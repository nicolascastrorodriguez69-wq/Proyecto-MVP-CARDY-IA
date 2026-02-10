const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../frontend/uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB límite
    },
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos de imagen'));
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/uploads', express.static(path.join(__dirname, '../frontend/uploads')));

// Inicializar base de datos
const dbPath = path.join(__dirname, 'database', 'db.sqlite');
const db = new sqlite3.Database(dbPath);

// Crear tablas si no existen
db.serialize(() => {
    // Tabla de clientes
    db.run(`CREATE TABLE IF NOT EXISTS clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        fecha_nacimiento DATE,
        identificacion TEXT,
        telefono TEXT NOT NULL,
        ciudad TEXT,
        direccion TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de proveedores
    db.run(`CREATE TABLE IF NOT EXISTS proveedores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        empresa TEXT NOT NULL,
        documento TEXT,
        fecha_nacimiento DATE,
        telefono TEXT,
        correo TEXT,
        ciudad TEXT,
        direccion TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de productos
    db.run(`CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        color TEXT NOT NULL,
        talla TEXT NOT NULL,
        precio DECIMAL(10,2) NOT NULL,
        tipo TEXT NOT NULL,
        cantidad INTEGER DEFAULT 0,
        imagen TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de pedidos
    db.run(`CREATE TABLE IF NOT EXISTS pedidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_id INTEGER NOT NULL,
        producto_id INTEGER NOT NULL,
        cantidad INTEGER NOT NULL,
        fecha DATE NOT NULL,
        telefono TEXT,
        direccion TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cliente_id) REFERENCES clientes (id),
        FOREIGN KEY (producto_id) REFERENCES productos (id)
    )`);

    // Tabla de inventario
    db.run(`CREATE TABLE IF NOT EXISTS inventario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre_producto TEXT NOT NULL,
        imagen TEXT,
        color TEXT NOT NULL,
        talla TEXT NOT NULL,
        precio DECIMAL(10,2) NOT NULL,
        tipo TEXT NOT NULL,
        cantidad INTEGER NOT NULL,
        proveedor_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (proveedor_id) REFERENCES proveedores (id)
    )`);

    console.log('Base de datos inicializada correctamente');
});

// ==================== RUTAS DE CLIENTES ====================

// Obtener todos los clientes
app.get('/api/clientes', (req, res) => {
    db.all('SELECT * FROM clientes ORDER BY nombre', (err, rows) => {
        if (err) {
            console.error('Error obteniendo clientes:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else {
            res.json(rows);
        }
    });
});

// Obtener un cliente por ID
app.get('/api/clientes/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM clientes WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Error obteniendo cliente:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (!row) {
            res.status(404).json({ error: 'Cliente no encontrado' });
        } else {
            res.json(row);
        }
    });
});

// Crear nuevo cliente
app.post('/api/clientes', (req, res) => {
    const { nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion } = req.body;
    
    if (!nombre || !telefono) {
        return res.status(400).json({ error: 'Nombre y teléfono son requeridos' });
    }

    db.run('INSERT INTO clientes (nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion) VALUES (?, ?, ?, ?, ?, ?)', 
        [nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion], 
        function(err) {
            if (err) {
                console.error('Error creando cliente:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else {
                res.status(201).json({ 
                    id: this.lastID, 
                    mensaje: 'Cliente creado correctamente' 
                });
            }
        }
    );
});

// Actualizar cliente
app.put('/api/clientes/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion } = req.body;
    
    if (!nombre || !telefono) {
        return res.status(400).json({ error: 'Nombre y teléfono son requeridos' });
    }

    db.run('UPDATE clientes SET nombre = ?, fecha_nacimiento = ?, identificacion = ?, telefono = ?, ciudad = ?, direccion = ? WHERE id = ?', 
        [nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion, id], 
        function(err) {
            if (err) {
                console.error('Error actualizando cliente:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else if (this.changes === 0) {
                res.status(404).json({ error: 'Cliente no encontrado' });
            } else {
                res.json({ mensaje: 'Cliente actualizado correctamente' });
            }
        }
    );
});

// Eliminar cliente
app.delete('/api/clientes/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM clientes WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error eliminando cliente:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Cliente no encontrado' });
        } else {
            res.json({ mensaje: 'Cliente eliminado correctamente' });
        }
    });
});

// ==================== RUTAS DE PROVEEDORES ====================

// Obtener todos los proveedores
app.get('/api/proveedores', (req, res) => {
    db.all('SELECT * FROM proveedores ORDER BY nombre', (err, rows) => {
        if (err) {
            console.error('Error obteniendo proveedores:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else {
            res.json(rows);
        }
    });
});

// Obtener un proveedor por ID
app.get('/api/proveedores/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM proveedores WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Error obteniendo proveedor:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (!row) {
            res.status(404).json({ error: 'Proveedor no encontrado' });
        } else {
            res.json(row);
        }
    });
});

// Crear nuevo proveedor
app.post('/api/proveedores', (req, res) => {
    const { nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion, telefono } = req.body;
    
    if (!nombre || !empresa) {
        return res.status(400).json({ error: 'Nombre y empresa son requeridos' });
    }

    db.run('INSERT INTO proveedores (nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion, telefono) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 
        [nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion, telefono], 
        function(err) {
            if (err) {
                console.error('Error creando proveedor:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else {
                res.status(201).json({ 
                    id: this.lastID, 
                    mensaje: 'Proveedor creado correctamente' 
                });
            }
        }
    );
});

// Actualizar proveedor
app.put('/api/proveedores/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion, telefono } = req.body;
    
    if (!nombre || !empresa) {
        return res.status(400).json({ error: 'Nombre y empresa son requeridos' });
    }

    db.run('UPDATE proveedores SET nombre = ?, empresa = ?, documento = ?, fecha_nacimiento = ?, correo = ?, ciudad = ?, direccion = ?, telefono = ? WHERE id = ?', 
        [nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion, telefono, id], 
        function(err) {
            if (err) {
                console.error('Error actualizando proveedor:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else if (this.changes === 0) {
                res.status(404).json({ error: 'Proveedor no encontrado' });
            } else {
                res.json({ mensaje: 'Proveedor actualizado correctamente' });
            }
        }
    );
});

// Eliminar proveedor
app.delete('/api/proveedores/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM proveedores WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error eliminando proveedor:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Proveedor no encontrado' });
        } else {
            res.json({ mensaje: 'Proveedor eliminado correctamente' });
        }
    });
});

// ==================== RUTAS DE PRODUCTOS ====================

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
    db.all('SELECT * FROM productos ORDER BY nombre', (err, rows) => {
        if (err) {
            console.error('Error obteniendo productos:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else {
            res.json(rows);
        }
    });
});

// Obtener un producto por ID
app.get('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM productos WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Error obteniendo producto:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (!row) {
            res.status(404).json({ error: 'Producto no encontrado' });
        } else {
            res.json(row);
        }
    });
});

// Crear nuevo producto
app.post('/api/productos', (req, res) => {
    const { nombre, color, talla, precio, tipo, cantidad, imagen } = req.body;
    
    if (!nombre || !color || !talla || !precio || !tipo) {
        return res.status(400).json({ error: 'Todos los campos básicos son requeridos' });
    }

    db.run('INSERT INTO productos (nombre, color, talla, precio, tipo, cantidad, imagen) VALUES (?, ?, ?, ?, ?, ?, ?)', 
        [nombre, color, talla, precio, tipo, cantidad || 0, imagen], 
        function(err) {
            if (err) {
                console.error('Error creando producto:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else {
                res.status(201).json({ 
                    id: this.lastID, 
                    mensaje: 'Producto creado correctamente' 
                });
            }
        }
    );
});

// Actualizar producto
app.put('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, color, talla, precio, tipo, cantidad, imagen } = req.body;
    
    if (!nombre || !color || !talla || !precio || !tipo) {
        return res.status(400).json({ error: 'Todos los campos básicos son requeridos' });
    }

    db.run('UPDATE productos SET nombre = ?, color = ?, talla = ?, precio = ?, tipo = ?, cantidad = ?, imagen = ? WHERE id = ?', 
        [nombre, color, talla, precio, tipo, cantidad || 0, imagen, id], 
        function(err) {
            if (err) {
                console.error('Error actualizando producto:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else if (this.changes === 0) {
                res.status(404).json({ error: 'Producto no encontrado' });
            } else {
                res.json({ mensaje: 'Producto actualizado correctamente' });
            }
        }
    );
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM productos WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error eliminando producto:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Producto no encontrado' });
        } else {
            res.json({ mensaje: 'Producto eliminado correctamente' });
        }
    });
});

// ==================== RUTAS DE PEDIDOS ====================

// Obtener todos los pedidos con información de cliente y producto
app.get('/api/pedidos', (req, res) => {
    const query = `
        SELECT p.*, c.nombre as cliente_nombre, pr.nombre as producto_nombre
        FROM pedidos p
        JOIN clientes c ON p.cliente_id = c.id
        JOIN productos pr ON p.producto_id = pr.id
        ORDER BY p.fecha DESC
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            console.error('Error obteniendo pedidos:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else {
            res.json(rows);
        }
    });
});

// Obtener un pedido por ID
app.get('/api/pedidos/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM pedidos WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Error obteniendo pedido:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (!row) {
            res.status(404).json({ error: 'Pedido no encontrado' });
        } else {
            res.json(row);
        }
    });
});

// Crear nuevo pedido
app.post('/api/pedidos', (req, res) => {
    const { cliente_id, producto_id, cantidad, fecha, telefono, direccion } = req.body;
    
    if (!cliente_id || !producto_id || !cantidad || !fecha) {
        return res.status(400).json({ error: 'Cliente, producto, cantidad y fecha son requeridos' });
    }

    db.run('INSERT INTO pedidos (cliente_id, producto_id, cantidad, fecha, telefono, direccion) VALUES (?, ?, ?, ?, ?, ?)', 
        [cliente_id, producto_id, cantidad, fecha, telefono, direccion], 
        function(err) {
            if (err) {
                console.error('Error creando pedido:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else {
                res.status(201).json({ 
                    id: this.lastID, 
                    mensaje: 'Pedido creado correctamente' 
                });
            }
        }
    );
});

// Actualizar pedido
app.put('/api/pedidos/:id', (req, res) => {
    const { id } = req.params;
    const { cliente_id, producto_id, cantidad, fecha, telefono, direccion } = req.body;
    
    if (!cliente_id || !producto_id || !cantidad || !fecha) {
        return res.status(400).json({ error: 'Cliente, producto, cantidad y fecha son requeridos' });
    }

    db.run('UPDATE pedidos SET cliente_id = ?, producto_id = ?, cantidad = ?, fecha = ?, telefono = ?, direccion = ? WHERE id = ?', 
        [cliente_id, producto_id, cantidad, fecha, telefono, direccion, id], 
        function(err) {
            if (err) {
                console.error('Error actualizando pedido:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else if (this.changes === 0) {
                res.status(404).json({ error: 'Pedido no encontrado' });
            } else {
                res.json({ mensaje: 'Pedido actualizado correctamente' });
            }
        }
    );
});

// Eliminar pedido
app.delete('/api/pedidos/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM pedidos WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error eliminando pedido:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Pedido no encontrado' });
        } else {
            res.json({ mensaje: 'Pedido eliminado correctamente' });
        }
    });
});

// ==================== RUTAS DE INVENTARIO ====================

// Obtener todo el inventario con información del proveedor
app.get('/api/inventario', (req, res) => {
    const query = `
        SELECT i.*, p.nombre as proveedor_nombre
        FROM inventario i
        JOIN proveedores p ON i.proveedor_id = p.id
        ORDER BY i.nombre_producto
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            console.error('Error obteniendo inventario:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else {
            res.json(rows);
        }
    });
});

// Obtener un item de inventario por ID
app.get('/api/inventario/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM inventario WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Error obteniendo item de inventario:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (!row) {
            res.status(404).json({ error: 'Item no encontrado' });
        } else {
            res.json(row);
        }
    });
});

// Crear nuevo item de inventario
app.post('/api/inventario', (req, res) => {
    const { nombre_producto, imagen, color, talla, precio, tipo, cantidad, proveedor_id } = req.body;
    
    if (!nombre_producto || !color || !talla || !precio || !tipo || cantidad === undefined || !proveedor_id) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    db.run('INSERT INTO inventario (nombre_producto, imagen, color, talla, precio, tipo, cantidad, proveedor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 
        [nombre_producto, imagen || null, color, talla, precio, tipo, cantidad, proveedor_id], 
        function(err) {
            if (err) {
                console.error('Error creando item de inventario:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else {
                res.status(201).json({ 
                    id: this.lastID, 
                    mensaje: 'Item creado correctamente' 
                });
            }
        }
    );
});

// Actualizar item de inventario
app.put('/api/inventario/:id', (req, res) => {
    const { id } = req.params;
    const { nombre_producto, imagen, color, talla, precio, tipo, cantidad, proveedor_id } = req.body;
    
    if (!nombre_producto || !color || !talla || !precio || !tipo || cantidad === undefined || !proveedor_id) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    db.run('UPDATE inventario SET nombre_producto = ?, imagen = ?, color = ?, talla = ?, precio = ?, tipo = ?, cantidad = ?, proveedor_id = ? WHERE id = ?', 
        [nombre_producto, imagen || null, color, talla, precio, tipo, cantidad, proveedor_id, id], 
        function(err) {
            if (err) {
                console.error('Error actualizando item de inventario:', err);
                res.status(500).json({ error: 'Error interno del servidor' });
            } else if (this.changes === 0) {
                res.status(404).json({ error: 'Item no encontrado' });
            } else {
                res.json({ mensaje: 'Item actualizado correctamente' });
            }
        }
    );
});

// Eliminar item de inventario
app.delete('/api/inventario/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM inventario WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error eliminando item de inventario:', err);
            res.status(500).json({ error: 'Error interno del servidor' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Item no encontrado' });
        } else {
            res.json({ mensaje: 'Item eliminado correctamente' });
        }
    });
});

// Ruta principal - servir el frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Ruta para subir imágenes
app.post('/api/upload', upload.single('imagen'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se subió ningún archivo' });
        }
        
        const imageUrl = `/uploads/${req.file.filename}`;
        res.json({ 
            success: true, 
            imageUrl: imageUrl,
            mensaje: 'Imagen subida correctamente' 
        });
    } catch (error) {
        console.error('Error subiendo imagen:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📁 Base de datos SQLite: ${dbPath}`);
    console.log(`🎯 FÁBRICA CARDY - Sistema de Inventario iniciado correctamente`);
});

// Manejo de cierre graceful
process.on('SIGINT', () => {
    console.log('\n🔄 Cerrando servidor...');
    db.close((err) => {
        if (err) {
            console.error('Error cerrando base de datos:', err);
        } else {
            console.log('✅ Base de datos cerrada correctamente');
        }
        process.exit(0);
    });
});