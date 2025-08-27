// src/app.js

const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const productsRouterFactory = require('./routes/products');
const cartsRouter = require('./routes/carts');
const { readJson, writeJson } = require('./utils/fileDb');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 8080;
const __ROOT = __dirname;

// ---------- Middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__ROOT, 'public')));

// ---------- Handlebars ----------
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__ROOT, 'views'));

// ---------- Rutas API ----------
const productsRouter = productsRouterFactory(io); // inyectamos io para emitir cambios
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

// ---------- Rutas Vistas ----------

// Home: lista estática de productos (HTTP)
app.get('/', async (req, res) => {
  try {
    const products = await readJson(path.join(__ROOT, 'data', 'products.json'));
    res.render('home', { products, title: 'Productos' });
  } catch (err) {
    console.error('Error leyendo products.json', err);
    res.status(500).send('Error interno');
  }
});

// Real-time: lista dinámica por WebSocket
app.get('/realtimeproducts', async (req, res) => {
  try {
    res.render('realTimeProducts', { title: 'Productos en Tiempo Real' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error interno');
  }
});

// ---------- Socket.io ----------
io.on('connection', async (socket) => {
  // Al conectar, enviamos estado inicial
  try {
    const products = await readJson(path.join(__ROOT, 'data', 'products.json'));
    socket.emit('products:init', products);
  } catch (e) {
    console.error('WS init error:', e);
  }

  // Crear producto por WS
  socket.on('product:create', async (payload) => {
    try {
      const file = path.join(__ROOT, 'data', 'products.json');
      const products = await readJson(file);

      // Validar campos mínimos (title, description, code, price, stock, category)
      const {
        title, description, code, price, stock, category, thumbnails
      } = payload || {};

      if (!title || !description || !code || price == null || stock == null || !category) {
        return socket.emit('error:message', 'Faltan campos obligatorios');
      }

      // thumbnails: array de strings (aceptamos string y lo convertimos)
      const thumbs = Array.isArray(thumbnails)
        ? thumbnails
        : (thumbnails ? [thumbnails] : []);

      // Autogenerar id (max + 1)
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
      await writeJson(file, products);

      // Broadcast a todos
      io.emit('product:created', newProduct);
    } catch (e) {
      console.error('product:create error:', e);
      socket.emit('error:message', 'No se pudo crear el producto');
    }
  });

  // Eliminar producto por WS
  socket.on('product:delete', async (id) => {
    try {
      const file = path.join(__ROOT, 'data', 'products.json');
      const products = await readJson(file);
      const idx = products.findIndex(p => String(p.id) === String(id));
      if (idx === -1) {
        return socket.emit('error:message', 'Producto no encontrado');
      }
      const [deleted] = products.splice(idx, 1);
      await writeJson(file, products);

      // Broadcast
      io.emit('product:deleted', deleted.id);
    } catch (e) {
      console.error('product:delete error:', e);
      socket.emit('error:message', 'No se pudo eliminar el producto');
    }
  });
});

// ---------- Start ----------
server.listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
  console.log(`Home:              http://localhost:${PORT}/`);
  console.log(`Real-time:         http://localhost:${PORT}/realtimeproducts`);
  console.log(`API productos:     http://localhost:${PORT}/api/products`);
  console.log(`API carritos:      http://localhost:${PORT}/api/carts`);
});