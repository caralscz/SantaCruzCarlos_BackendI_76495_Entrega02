
# API de E-commerce - Productos y Carritos  con WebSockets

## Objetivos

Desarrollar una API RESTful desarrollada con Node.js, Express, Handlebars y Socket.io para la gestión de productos y carritos de compra en tiempo real, con persistencia en sistema de archivos JSON

## Entrega 02
- Curso: Programación Backend I. Desarrollo Avanzado de Backend 
- Comisión 76495 Del 02/07/25 al 04/09/25 Miércoles 20:30 a 22:30h
- Alumno:  Carlos Alfredo santa Cruz
- Profesor: Diego Polverelli - Adjunto o Tutor: Ivan Passalia

---

## Requisitos
- Desarrollo del Servidor
- El servidor debe estar basado en Node.js y Express, y debe escuchar en el puerto 8080. 
- Se deben disponer dos grupos de rutas:  /products y /carts. 
- Estos endpoints estarán implementados con el router de Express
- Se agregar una vista “realTimeProducts.handlebars”, la cual vive en el endpoint “/realtimeproducts” en el views router.
- Usa la misma lista de productos y trabaja con websockets.
- El proyecto trabaja con Handlebars y websocket (socket.io).
Al trabajar con websockets, cada vez que creemos un producto nuevo, o bien cada vez que eliminemos un producto, se debe actualizar automáticamente en dicha vista la lista.
- Crear una vista “home.handlebars” la cual contenga una lista de todos los productos agregados hasta el momento
- Para la creación y eliminación de un producto, crear un formulario simple en misma la vista realTimeProducts.handlebars para que el contenido se envíe desde websockets y no HTTP. 
- Se agrega el boton de delete de cada producto en el mismo renglon desplegado, para borrarlo si se desea.

---
## Instalación  ⚙️

1. Clona el repositorio o crea los archivos del proyecto
2. Instala las dependencias:
```bash
npm install  express express-handlebars socket.io
```

3. Ejecuta el servidor:
```bash
# node src/app.js
```

4. Luego podrá acceder a la aplicación desde cualquier navegador en **localhost** desde
[http://localhost:8080](http://localhost:8080)
[http://localhost:8080/realtimeproducts](http://localhost:8080/realtimeproducts)
[http://localhost:8080/api/products](http://localhost:8080/api/products)
[http://localhost:8080/api/carts](http://localhost:8080/api/carts)

## Estructura del Proyecto

```
proyecto/
+- package.json
+- src/
¦  +- app.js              # Servidor principal
¦  +- utils/
¦  ¦  +- fileDb.js
¦  +- routes/
¦  ¦  +- products.js      # Rutas de productos 
¦  ¦  +- carts.js         # Rutas de carritos  
¦  +- data/
¦  ¦  +- products.json    # Archivo json de productos
¦  ¦  +- carts.json       # Archivo json de carritos 
¦  +- views/
¦  ¦  +- layouts/
¦  ¦  ¦  +- main.handlebars
¦  ¦  +- home.handlebars
¦  ¦  +- realTimeProducts.handlebars
¦  +- public/
¦     +- imgShop/          # imágenes

```

##  Endpoints de la API

### Productos (`/api/products`)

  - GET /api/products - Obtener todos los productos (con query param limit opcional)
  - GET /api/products/:pid - Obtener producto por ID
  - POST /api/products - Crear nuevo producto
  - DELETE /api/products/:pid - Elimina un producto específico.
**Ejemplos:**
```bash
  GET http://localhost:8080/api/products?limit=5
  GET http://localhost:8080/api/products/1
```

### Carrito (Carts) (`/api/carts`)
  - GET  /api/carts       - Obtener todos los carritos
  - GET  /api/carts/:cid  - Obtener carrito por ID
  - POST /api/carts       - Crear nuevo carrito
  - POST /api/carts/:cid/product/:pid - Agregar producto al carrito
  - DELETE /api/carts/:cid/product/:pid    Elimina un producto específico del carrito.

---
### Librerias utilizadas  📚

- [Express](https://expressjs.com/): Express es un marco de aplicación web Node.js que proporciona un conjunto de características para aplicaciones web y móviles.
- [Node.js](https://nodejs.org/es): Node.js® es un entorno de ejecución de JavaScript que permite a los desarrolladores crear servidores, aplicaciones web, herramientas de línea de comandos y scripts.
- [handlebash](https://handlebarsjs.com/) Handlebars es un lenguaje de plantillas sencillo que se usa principalmente para generar HTML, pero también puede crear otros formatos de texto. Las plantillas de Handlebars constan de texto normal intercalado con expresiones Handlebars.
- [Socket.io](https://socket.io/) IO es una biblioteca para el control de eventos de aplicaciones web en tiempo real. Permite la comunicación bidireccional en tiempo real entre clientes web y servidores. ​ Consta de dos componentes: un cliente y un servidor.