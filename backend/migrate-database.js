const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Conectar a la base de datos
const dbPath = path.join(__dirname, 'database', 'db.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🔄 Iniciando migración de base de datos...');

db.serialize(() => {
    // Primero, vamos a recrear las tablas con la estructura correcta
    console.log('📝 Recreando tablas con estructura actualizada...');
    
    // Crear tabla temporal para clientes
    db.run(`CREATE TABLE IF NOT EXISTS clientes_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        fecha_nacimiento DATE,
        identificacion TEXT,
        telefono TEXT NOT NULL,
        ciudad TEXT,
        direccion TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    
    // Migrar datos existentes de clientes
    db.run(`INSERT INTO clientes_new (id, nombre, telefono, created_at, fecha_nacimiento, identificacion, ciudad, direccion)
            SELECT id, nombre, telefono, created_at, fecha_nacimiento, identificacion, ciudad, direccion FROM clientes`);
    
    // Crear tabla temporal para proveedores (sin telefono como NOT NULL)
    db.run(`CREATE TABLE IF NOT EXISTS proveedores_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        empresa TEXT NOT NULL,
        documento TEXT,
        fecha_nacimiento DATE,
        correo TEXT,
        ciudad TEXT,
        direccion TEXT,
        telefono TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    
    // Migrar datos existentes de proveedores
    db.run(`INSERT INTO proveedores_new (id, nombre, empresa, telefono, created_at, documento, fecha_nacimiento, correo, ciudad, direccion)
            SELECT id, nombre, empresa, telefono, created_at, documento, fecha_nacimiento, correo, ciudad, direccion FROM proveedores`);
    
    // Crear tabla temporal para productos
    db.run(`CREATE TABLE IF NOT EXISTS productos_new (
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
    
    // Migrar datos existentes de productos
    db.run(`INSERT INTO productos_new (id, nombre, color, talla, precio, tipo, created_at, cantidad, imagen)
            SELECT id, nombre, color, talla, precio, tipo, created_at, cantidad, imagen FROM productos`);
    
    // Crear tabla temporal para pedidos
    db.run(`CREATE TABLE IF NOT EXISTS pedidos_new (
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
    
    // Migrar datos existentes de pedidos
    db.run(`INSERT INTO pedidos_new (id, cliente_id, producto_id, cantidad, fecha, created_at, telefono, direccion)
            SELECT id, cliente_id, producto_id, cantidad, fecha, created_at, telefono, direccion FROM pedidos`);
    
    // Ahora reemplazar las tablas originales
    setTimeout(() => {
        db.run(`DROP TABLE clientes`);
        db.run(`ALTER TABLE clientes_new RENAME TO clientes`);
        
        db.run(`DROP TABLE proveedores`);
        db.run(`ALTER TABLE proveedores_new RENAME TO proveedores`);
        
        db.run(`DROP TABLE productos`);
        db.run(`ALTER TABLE productos_new RENAME TO productos`);
        
        db.run(`DROP TABLE pedidos`);
        db.run(`ALTER TABLE pedidos_new RENAME TO pedidos`);
        
        console.log('✅ Migración completada');
        
        // Cerrar la conexión
        db.close((err) => {
            if (err) {
                console.error('Error cerrando la base de datos:', err);
            } else {
                console.log('🔒 Conexión a la base de datos cerrada');
                console.log('🎯 Base de datos migrada exitosamente');
            }
        });
    }, 1000);
});