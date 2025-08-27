//  src/routes/carts.js
// ------------------------------------------------------------ +

const express = require('express');
const path = require('path');
const { readJson, writeJson } = require('../utils/fileDb');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'carts.json');

// ------------------------------------------------------------ +
// POST /api/carts/ (crear carrito)
router.post('/', async (req, res) => {
  try {
    const carts = await readJson(DATA_FILE);
    const nextId = (carts.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1);
    const newCart = {
      id: nextId,
      products: [],
      timestamp: new Date().toISOString()
    };
    carts.push(newCart);
    await writeJson(DATA_FILE, carts);
    res.status(201).json(newCart);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error creando carrito' });
  }
});
// ------------------------------------------------------------ +
// GET /api/carts/(listar productos del carrito)
router.get('/', async (req, res) => {
  try {
    const carts = await readJson(DATA_FILE);
    res.json(carts);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error leyendo carrito' });
  }
});

// ------------------------------------------------------------ +
// GET /api/carts/:cid (listar productos del carrito)
router.get('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const carts = await readJson(DATA_FILE);
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });
    res.json(cart.products);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error leyendo carrito' });
  }
});

// ------------------------------------------------------------ +
// POST /api/carts/:cid/product/:pid (agregar producto o incrementar cantidad)
router.post('/:cid/product/:pid', async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const carts = await readJson(DATA_FILE);
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });

    let item = cart.products.find(p => String(p.product) === String(pid));
    if (item) {
      item.quantity += 1;
    } else {
      item = { product: Number(pid), quantity: 1 };
      cart.products.push(item);
    }

    await writeJson(DATA_FILE, carts);
    res.status(201).json(cart);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error agregando producto al carrito' });
  }
});

// ------------------------------------------------------------ +
// DELETE /api/carts/:cid (eliminar carrito)
router.delete('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const carts = await readJson(DATA_FILE);
    const idx = carts.findIndex(c => String(c.id) === String(cid));
    if (idx === -1) return res.status(404).json({ error: 'Carrito no encontrado' });

    const [deleted] = carts.splice(idx, 1);
    await writeJson(DATA_FILE, carts);
    res.json({ message: 'Carrito eliminado', deleted });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error eliminando carrito' });
  }
});

// ------------------------------------------------------------ +
// DELETE /api/carts/:cid/product/:pid (eliminar producto específico del carrito)
router.delete('/:cid/product/:pid', async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const carts = await readJson(DATA_FILE);
    const cart = carts.find(c => String(c.id) === String(cid));
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });

    const before = cart.products.length;
    cart.products = cart.products.filter(p => String(p.product) !== String(pid));

    if (cart.products.length === before) {
      return res.status(404).json({ error: 'Producto no estaba en el carrito' });
    }

    await writeJson(DATA_FILE, carts);
    res.json(cart);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error eliminando producto del carrito' });
  }
});

module.exports = router;
