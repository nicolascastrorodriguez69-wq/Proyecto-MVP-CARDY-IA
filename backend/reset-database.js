const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ruta de la base de datos
const dbPath = path.join(__dirname, 'database', 'db.sqlite');

console.log('🔄 Eliminando base de datos existente...');

// Eliminar la base de datos existente
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('✅ Base de datos eliminada');
}

// Crear nueva base de datos
const db = new sqlite3.Database(dbPath);

console.log('🔄 Creando nueva base de datos con estructura actualizada...');

db.serialize(() => {
    // Tabla de clientes
    db.run(`CREATE TABLE clientes (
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
    db.run(`CREATE TABLE proveedores (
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
    db.run(`CREATE TABLE productos (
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
    db.run(`CREATE TABLE pedidos (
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
    db.run(`CREATE TABLE inventario (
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

    console.log('✅ Tablas creadas correctamente');
});

// Cerrar la conexión
db.close((err) => {
    if (err) {
        console.error('Error cerrando la base de datos:', err);
    } else {
        console.log('🔒 Conexión a la base de datos cerrada');
        console.log('🎯 Base de datos recreada exitosamente');
        console.log('💡 Puedes ejecutar "npm run seed" para agregar datos de ejemplo');
    }
});