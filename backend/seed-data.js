const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Conectar a la base de datos
const dbPath = path.join(__dirname, 'database', 'db.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🌱 Insertando datos de ejemplo...');

db.serialize(() => {
    // Insertar clientes de ejemplo
    const clientes = [
        ['María García', '1985-03-15', '12345678', '555-0101', 'Bogotá', 'Calle 123 #45-67'],
        ['Juan Pérez', '1990-07-22', '87654321', '555-0102', 'Medellín', 'Carrera 50 #30-20'],
        ['Ana López', '1988-11-08', '11223344', '555-0103', 'Cali', 'Avenida 6 #25-30'],
        ['Carlos Rodríguez', '1992-05-12', '44332211', '555-0104', 'Barranquilla', 'Calle 72 #10-15'],
        ['Laura Martínez', '1987-09-30', '55667788', '555-0105', 'Cartagena', 'Transversal 8 #12-34']
    ];

    const insertCliente = db.prepare('INSERT INTO clientes (nombre, fecha_nacimiento, identificacion, telefono, ciudad, direccion) VALUES (?, ?, ?, ?, ?, ?)');
    clientes.forEach(cliente => {
        insertCliente.run(cliente);
    });
    insertCliente.finalize();

    // Insertar proveedores de ejemplo
    const proveedores = [
        ['Roberto Silva', 'Cueros Premium S.A.', '98765432', '1975-04-10', 'roberto@cuerospremium.com', 'Bogotá', 'Zona Industrial Norte'],
        ['Carmen Vega', 'Materiales del Calzado Ltda.', '12398765', '1980-08-25', 'carmen@materialescalzado.com', 'Medellín', 'Sector Guayabal'],
        ['Diego Morales', 'Suelas y Accesorios', '45612378', '1978-12-03', 'diego@suelasyaccesorios.com', 'Cali', 'Parque Industrial'],
        ['Patricia Ruiz', 'Distribuidora El Zapato', '78945612', '1983-06-18', 'patricia@elzapato.com', 'Bucaramanga', 'Centro Comercial'],
        ['Fernando Castro', 'Insumos Industriales', '32165498', '1976-01-14', 'fernando@insumosindustriales.com', 'Pereira', 'Zona Franca']
    ];

    const insertProveedor = db.prepare('INSERT INTO proveedores (nombre, empresa, documento, fecha_nacimiento, correo, ciudad, direccion) VALUES (?, ?, ?, ?, ?, ?, ?)');
    proveedores.forEach(proveedor => {
        insertProveedor.run(proveedor);
    });
    insertProveedor.finalize();

    // Insertar productos de ejemplo
    const productos = [
        ['Zapato Clásico Oxford', 'Negro', '42', 89.99, 'Zapato', 15, 'images/zapato-oxford.jpg'],
        ['Sandalia Verano', 'Marrón', '38', 45.50, 'Sandalia', 25, 'images/sandalia-verano.jpg'],
        ['Bota de Trabajo', 'Negro', '44', 120.00, 'Bota', 8, 'images/bota-trabajo.jpg'],
        ['Deportivo Running', 'Blanco', '40', 75.25, 'Deportivo', 30, 'images/deportivo-running.jpg'],
        ['Zapato Casual', 'Café', '41', 65.00, 'Zapato', 20, 'images/zapato-casual.jpg'],
        ['Sandalia Plataforma', 'Beige', '37', 55.75, 'Sandalia', 12, 'images/sandalia-plataforma.jpg'],
        ['Bota Montaña', 'Marrón', '43', 145.00, 'Bota', 6, 'images/bota-montana.jpg'],
        ['Deportivo Basketball', 'Negro', '45', 95.50, 'Deportivo', 18, 'images/deportivo-basketball.jpg']
    ];

    const insertProducto = db.prepare('INSERT INTO productos (nombre, color, talla, precio, tipo, cantidad, imagen) VALUES (?, ?, ?, ?, ?, ?, ?)');
    productos.forEach(producto => {
        insertProducto.run(producto);
    });
    insertProducto.finalize();

    // Insertar pedidos de ejemplo
    const pedidos = [
        [1, 1, 2, '2024-02-01', '555-0101', 'Calle 123 #45-67, Bogotá'],
        [2, 3, 1, '2024-02-02', '555-0102', 'Carrera 50 #30-20, Medellín'],
        [3, 2, 3, '2024-02-03', '555-0103', 'Avenida 6 #25-30, Cali'],
        [4, 4, 1, '2024-02-04', '555-0104', 'Calle 72 #10-15, Barranquilla'],
        [5, 5, 2, '2024-02-05', '555-0105', 'Transversal 8 #12-34, Cartagena'],
        [1, 6, 1, '2024-02-06', '555-0101', 'Calle 123 #45-67, Bogotá'],
        [2, 7, 2, '2024-02-07', '555-0102', 'Carrera 50 #30-20, Medellín']
    ];

    const insertPedido = db.prepare('INSERT INTO pedidos (cliente_id, producto_id, cantidad, fecha, telefono, direccion) VALUES (?, ?, ?, ?, ?, ?)');
    pedidos.forEach(pedido => {
        insertPedido.run(pedido);
    });
    insertPedido.finalize();

    // Insertar inventario de ejemplo
    const inventario = [
        ['Zapato Ejecutivo', null, 'Negro', '42', 95.00, 'Zapato', 25, 1],
        ['Sandalia Casual', null, 'Café', '38', 48.00, 'Sandalia', 15, 2],
        ['Bota Industrial', null, 'Negro', '44', 135.00, 'Bota', 8, 3],
        ['Tenis Deportivo', null, 'Blanco', '40', 80.00, 'Deportivo', 30, 4],
        ['Zapato Formal', null, 'Marrón', '41', 70.00, 'Zapato', 20, 5],
        ['Sandalia Playa', null, 'Azul', '37', 35.00, 'Sandalia', 12, 1],
        ['Bota Vaquera', null, 'Café', '43', 160.00, 'Bota', 6, 2],
        ['Deportivo Cross', null, 'Gris', '45', 110.00, 'Deportivo', 18, 3],
        ['Zapato Mocasín', null, 'Negro', '39', 85.00, 'Zapato', 22, 4],
        ['Sandalia Elegante', null, 'Dorado', '36', 65.00, 'Sandalia', 10, 5]
    ];

    const insertInventario = db.prepare('INSERT INTO inventario (nombre_producto, imagen, color, talla, precio, tipo, cantidad, proveedor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    inventario.forEach(item => {
        insertInventario.run(item);
    });
    insertInventario.finalize();

    console.log('✅ Datos de ejemplo insertados correctamente');
    console.log('📊 Resumen:');
    console.log('   - 5 Clientes');
    console.log('   - 5 Proveedores');
    console.log('   - 8 Productos');
    console.log('   - 7 Pedidos');
    console.log('   - 10 Items de Inventario');
});

// Cerrar la conexión
db.close((err) => {
    if (err) {
        console.error('Error cerrando la base de datos:', err);
    } else {
        console.log('🔒 Conexión a la base de datos cerrada');
    }
});