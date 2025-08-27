// src/routes/products.js
// ------------------------------------------------------------ +
// Implementa todos los endpoints pedidos. Emite por io cuando 
// se crean/eliminan productos vía HTTP también (además de WS).
// ------------------------------------------------------------ +

const express = require('express');
const path = require('path');
const { readJson, writeJson } = require('../utils/fileDb');

module.exports = function(productsIo) {
  const router = express.Router();
  const DATA_FILE = path.join(__dirname, '..', 'data', 'products.json');

  // GET /api/products/  (listar todos)
  router.get('/', async (req, res) => {
    try {
      const products = await readJson(DATA_FILE);
      res.json(products);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Error leyendo productos' });
    }
  });

  // ------------------------------------------------------------ +
  // GET /api/products/:pid  (por id)
  router.get('/:pid', async (req, res) => {
    try {
      const { pid } = req.params;
      const products = await readJson(DATA_FILE);
      const product = products.find(p => String(p.id) === String(pid));
      if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
      res.json(product);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Error leyendo productos' });
    }
  });

  // ------------------------------------------------------------ +
  // POST /api/products/ (crear)
  router.post('/', async (req, res) => {
    try {
      const products = await readJson(DATA_FILE);
      const {
        title, description, code, price, stock, category, thumbnails
      } = req.body || {};

      if (!title || !description || !code || price == null || stock == null || !category) {
        return res.status(400).json({ error: 'Faltan campos obligatorios' });
      }

      const thumbs = Array.isArray(thumbnails)
        ? thumbnails
        : (thumbnails ? [thumbnails] : []);

      const nextId = (products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1);
      const newProduct = {
        id: nextId,
        title,
        description,
        code,
        price: Number(price),
        stock: Number(stock),
        category,
        thumbnails: thumbs
      };

      products.push(newProduct);
      await writeJson(DATA_FILE, products);

      // Emitir a sockets para refrescar vista realtime
      productsIo.emit('product:created', newProduct);

      res.status(201).json(newProduct);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Error creando producto' });
    }
  });

  // ------------------------------------------------------------ +
  // PUT /api/products/:pid (actualizar, sin tocar id)
  router.put('/:pid', async (req, res) => {
    try {
      const { pid } = req.params;
      const update = { ...req.body };
      if ('id' in update) delete update.id;

      const products = await readJson(DATA_FILE);
      const idx = products.findIndex(p => String(p.id) === String(pid));
      if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' });

      // Normalizar thumbnails si vino como string
      if (update.thumbnails && !Array.isArray(update.thumbnails)) {
        update.thumbnails = [update.thumbnails];
      }

      products[idx] = { ...products[idx], ...update };
      await writeJson(DATA_FILE, products);

      res.json(products[idx]);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Error actualizando producto' });
    }
  });

  // ------------------------------------------------------------ +
  // DELETE /api/products/:pid (eliminar)
  router.delete('/:pid', async (req, res) => {
    try {
      const { pid } = req.params;
      const products = await readJson(DATA_FILE);
      const idx = products.findIndex(p => String(p.id) === String(pid));
      if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' });

      const [deleted] = products.splice(idx, 1);
      await writeJson(DATA_FILE, products);

      // Emitir a sockets para refrescar vista realtime
      productsIo.emit('product:deleted', deleted.id);

      res.json({ message: 'Producto eliminado', deleted });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Error eliminando producto' });
    }
  });
  // ------------------------------------------------------------ +

  return router;
};
