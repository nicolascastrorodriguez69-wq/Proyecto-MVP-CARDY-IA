// Variables globales
const API_BASE_URL = 'http://localhost:3000/api';
let editandoId = null;
let tipoEditando = null;

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    mostrarFechaActual();
    cargarDatosIniciales();
});

// Mostrar fecha actual en la barra superior
function mostrarFechaActual() {
    const fecha = new Date();
    const opciones = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('fechaActual').textContent = 
        fecha.toLocaleDateString('es-ES', opciones);
}

// Navegación entre secciones
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    const secciones = document.querySelectorAll('.seccion');
    secciones.forEach(s => s.classList.remove('active'));
    
    // Mostrar la sección seleccionada
    document.getElementById(seccion + '-section').classList.add('active');
    
    // Actualizar menú activo
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    event.target.closest('.menu-item').classList.add('active');
    
    // Cargar datos de la sección
    switch(seccion) {
        case 'clientes':
            cargarClientes();
            break;
        case 'proveedores':
            cargarProveedores();
            break;
        case 'productos':
            cargarProductos();
            break;
        case 'pedidos':
            cargarPedidos();
            break;
        case 'inventario':
            cargarInventario();
            break;
        case 'soporte':
            // La sección de soporte no necesita cargar datos
            break;
    }
}

// Cargar datos iniciales
async function cargarDatosIniciales() {
    try {
        await cargarClientes();
        await cargarProveedores();
        await cargarProductos();
        await cargarPedidos();
        await cargarInventario();
    } catch (error) {
        console.error('Error cargando datos iniciales:', error);
    }
}

// ==================== CLIENTES ====================

async function cargarClientes() {
    try {
        const response = await fetch(`${API_BASE_URL}/clientes`);
        const clientes = await response.json();
        
        const tbody = document.getElementById('tabla-clientes');
        tbody.innerHTML = '';
        
        clientes.forEach(cliente => {
            const fechaNacimiento = cliente.fecha_nacimiento ? new Date(cliente.fecha_nacimiento).toLocaleDateString('es-ES') : 'N/A';
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${fechaNacimiento}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.identificacion || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.telefono}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.ciudad || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cliente.direccion || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editarCliente(${cliente.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="confirmarEliminar('cliente', ${cliente.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando clientes:', error);
        mostrarAlerta('Error cargando clientes', 'error');
    }
}

function mostrarFormularioCliente(cliente = null) {
    editandoId = cliente ? cliente.id : null;
    tipoEditando = 'cliente';
    
    const titulo = cliente ? 'Editar Cliente' : 'Nuevo Cliente';
    document.getElementById('modal-titulo').textContent = titulo;
    
    const fechaNacimiento = cliente && cliente.fecha_nacimiento ? cliente.fecha_nacimiento.split('T')[0] : '';
    
    document.getElementById('modal-contenido').innerHTML = `
        <form id="form-cliente" onsubmit="guardarCliente(event)">
            <div class="space-y-4">
                <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" id="cliente-nombre" class="form-input" value="${cliente ? cliente.nombre : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Fecha de Nacimiento</label>
                    <input type="date" id="cliente-fecha-nacimiento" class="form-input" value="${fechaNacimiento}">
                </div>
                <div class="form-group">
                    <label class="form-label">Identificación</label>
                    <input type="text" id="cliente-identificacion" class="form-input" value="${cliente ? cliente.identificacion || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Teléfono</label>
                    <input type="tel" id="cliente-telefono" class="form-input" value="${cliente ? cliente.telefono : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Ciudad</label>
                    <input type="text" id="cliente-ciudad" class="form-input" value="${cliente ? cliente.ciudad || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Dirección</label>
                    <input type="text" id="cliente-direccion" class="form-input" value="${cliente ? cliente.direccion || '' : ''}">
                </div>
            </div>
            <div class="form-buttons flex space-x-3">
                <button type="button" onclick="cerrarModal()" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-lg transition-colors">
                    Cancelar
                </button>
                <button type="submit" class="flex-1 bg-cardy-mint hover:bg-cardy-mint-dark text-white py-2 px-4 rounded-lg transition-colors">
                    ${cliente ? 'Actualizar' : 'Guardar'}
                </button>
            </div>
        </form>
    `;
    
    mostrarModal();
}

async function guardarCliente(event) {
    event.preventDefault();
    
    const cliente = {
        nombre: document.getElementById('cliente-nombre').value,
        fecha_nacimiento: document.getElementById('cliente-fecha-nacimiento').value || null,
        identificacion: document.getElementById('cliente-identificacion').value || null,
        telefono: document.getElementById('cliente-telefono').value,
        ciudad: document.getElementById('cliente-ciudad').value || null,
        direccion: document.getElementById('cliente-direccion').value || null
    };
    
    try {
        const url = editandoId ? `${API_BASE_URL}/clientes/${editandoId}` : `${API_BASE_URL}/clientes`;
        const method = editandoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(cliente)
        });
        
        if (response.ok) {
            cerrarModal();
            cargarClientes();
            mostrarAlerta(editandoId ? 'Cliente actualizado correctamente' : 'Cliente creado correctamente', 'success');
        } else {
            throw new Error('Error al guardar cliente');
        }
    } catch (error) {
        console.error('Error guardando cliente:', error);
        mostrarAlerta('Error al guardar cliente', 'error');
    }
}

async function editarCliente(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/clientes/${id}`);
        const cliente = await response.json();
        mostrarFormularioCliente(cliente);
    } catch (error) {
        console.error('Error cargando cliente:', error);
        mostrarAlerta('Error cargando cliente', 'error');
    }
}

// ==================== PROVEEDORES ====================

async function cargarProveedores() {
    try {
        const response = await fetch(`${API_BASE_URL}/proveedores`);
        const proveedores = await response.json();
        
        const tbody = document.getElementById('tabla-proveedores');
        tbody.innerHTML = '';
        
        proveedores.forEach(proveedor => {
            const fechaNacimiento = proveedor.fecha_nacimiento ? new Date(proveedor.fecha_nacimiento).toLocaleDateString('es-ES') : 'N/A';
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.empresa}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.documento || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.telefono || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${fechaNacimiento}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.correo || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.ciudad || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proveedor.direccion || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editarProveedor(${proveedor.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="confirmarEliminar('proveedor', ${proveedor.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando proveedores:', error);
        mostrarAlerta('Error cargando proveedores', 'error');
    }
}

function mostrarFormularioProveedor(proveedor = null) {
    editandoId = proveedor ? proveedor.id : null;
    tipoEditando = 'proveedor';
    
    const titulo = proveedor ? 'Editar Proveedor' : 'Nuevo Proveedor';
    document.getElementById('modal-titulo').textContent = titulo;
    
    const fechaNacimiento = proveedor && proveedor.fecha_nacimiento ? proveedor.fecha_nacimiento.split('T')[0] : '';
    
    document.getElementById('modal-contenido').innerHTML = `
        <form id="form-proveedor" onsubmit="guardarProveedor(event)">
            <div class="space-y-4">
                <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" id="proveedor-nombre" class="form-input" value="${proveedor ? proveedor.nombre : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Empresa</label>
                    <input type="text" id="proveedor-empresa" class="form-input" value="${proveedor ? proveedor.empresa : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Documento</label>
                    <input type="text" id="proveedor-documento" class="form-input" value="${proveedor ? proveedor.documento || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Fecha de Nacimiento</label>
                    <input type="date" id="proveedor-fecha-nacimiento" class="form-input" value="${fechaNacimiento}">
                </div>
                <div class="form-group">
                    <label class="form-label">Teléfono</label>
                    <input type="tel" id="proveedor-telefono" class="form-input" value="${proveedor ? proveedor.telefono || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Correo</label>
                    <input type="email" id="proveedor-correo" class="form-input" value="${proveedor ? proveedor.correo || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Ciudad</label>
                    <input type="text" id="proveedor-ciudad" class="form-input" value="${proveedor ? proveedor.ciudad || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Dirección</label>
                    <input type="text" id="proveedor-direccion" class="form-input" value="${proveedor ? proveedor.direccion || '' : ''}">
                </div>
            </div>
            <div class="form-buttons flex space-x-3">
                <button type="button" onclick="cerrarModal()" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-lg transition-colors">
                    Cancelar
                </button>
                <button type="submit" class="flex-1 bg-cardy-mint hover:bg-cardy-mint-dark text-white py-2 px-4 rounded-lg transition-colors">
                    ${proveedor ? 'Actualizar' : 'Guardar'}
                </button>
            </div>
        </form>
    `;
    
    mostrarModal();
}

async function guardarProveedor(event) {
    event.preventDefault();
    
    const proveedor = {
        nombre: document.getElementById('proveedor-nombre').value,
        empresa: document.getElementById('proveedor-empresa').value,
        documento: document.getElementById('proveedor-documento').value || null,
        fecha_nacimiento: document.getElementById('proveedor-fecha-nacimiento').value || null,
        telefono: document.getElementById('proveedor-telefono').value || null,
        correo: document.getElementById('proveedor-correo').value || null,
        ciudad: document.getElementById('proveedor-ciudad').value || null,
        direccion: document.getElementById('proveedor-direccion').value || null
    };
    
    try {
        const url = editandoId ? `${API_BASE_URL}/proveedores/${editandoId}` : `${API_BASE_URL}/proveedores`;
        const method = editandoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(proveedor)
        });
        
        if (response.ok) {
            cerrarModal();
            cargarProveedores();
            mostrarAlerta(editandoId ? 'Proveedor actualizado correctamente' : 'Proveedor creado correctamente', 'success');
        } else {
            throw new Error('Error al guardar proveedor');
        }
    } catch (error) {
        console.error('Error guardando proveedor:', error);
        mostrarAlerta('Error al guardar proveedor', 'error');
    }
}

async function editarProveedor(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/proveedores/${id}`);
        const proveedor = await response.json();
        mostrarFormularioProveedor(proveedor);
    } catch (error) {
        console.error('Error cargando proveedor:', error);
        mostrarAlerta('Error cargando proveedor', 'error');
    }
}

// ==================== PRODUCTOS ====================

async function cargarProductos() {
    try {
        const response = await fetch(`${API_BASE_URL}/productos`);
        const productos = await response.json();
        
        const tbody = document.getElementById('tabla-productos');
        tbody.innerHTML = '';
        
        productos.forEach(producto => {
            const imagenDisplay = producto.imagen ? `<img src="${producto.imagen}" alt="Producto" class="w-8 h-8 object-cover rounded">` : 'Sin imagen';
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${producto.nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${producto.color}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${producto.talla}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${producto.precio}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${producto.tipo}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${producto.cantidad || 0}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${imagenDisplay}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editarProducto(${producto.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="confirmarEliminar('producto', ${producto.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando productos:', error);
        mostrarAlerta('Error cargando productos', 'error');
    }
}

function mostrarFormularioProducto(producto = null) {
    editandoId = producto ? producto.id : null;
    tipoEditando = 'producto';
    
    const titulo = producto ? 'Editar Producto' : 'Nuevo Producto';
    document.getElementById('modal-titulo').textContent = titulo;
    
    document.getElementById('modal-contenido').innerHTML = `
        <form id="form-producto" onsubmit="guardarProducto(event)">
            <div class="space-y-4">
                <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" id="producto-nombre" class="form-input" value="${producto ? producto.nombre : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Color</label>
                    <input type="text" id="producto-color" class="form-input" value="${producto ? producto.color : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Talla</label>
                    <input type="text" id="producto-talla" class="form-input" value="${producto ? producto.talla : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Precio</label>
                    <input type="number" step="0.01" id="producto-precio" class="form-input" value="${producto ? producto.precio : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tipo</label>
                    <select id="producto-tipo" class="form-input" required>
                        <option value="">Seleccionar tipo</option>
                        <option value="Zapato" ${producto && producto.tipo === 'Zapato' ? 'selected' : ''}>Zapato</option>
                        <option value="Sandalia" ${producto && producto.tipo === 'Sandalia' ? 'selected' : ''}>Sandalia</option>
                        <option value="Bota" ${producto && producto.tipo === 'Bota' ? 'selected' : ''}>Bota</option>
                        <option value="Deportivo" ${producto && producto.tipo === 'Deportivo' ? 'selected' : ''}>Deportivo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Cantidad</label>
                    <input type="number" id="producto-cantidad" class="form-input" value="${producto ? producto.cantidad || 0 : 0}" min="0" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Subir Imagen</label>
                    <input type="file" id="producto-imagen" class="form-input" accept="image/*">
                    ${producto && producto.imagen ? `<p class="text-sm text-gray-500 mt-1">Imagen actual: ${producto.imagen}</p>` : ''}
                </div>
            </div>
            <div class="form-buttons flex space-x-3">
                <button type="button" onclick="cerrarModal()" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-lg transition-colors">
                    Cancelar
                </button>
                <button type="submit" class="flex-1 bg-cardy-mint hover:bg-cardy-mint-dark text-white py-2 px-4 rounded-lg transition-colors">
                    ${producto ? 'Actualizar' : 'Guardar'}
                </button>
            </div>
        </form>
    `;
    
    mostrarModal();
}

async function guardarProducto(event) {
    event.preventDefault();
    
    const imagenFile = document.getElementById('producto-imagen').files[0];
    let imagenUrl = null;
    
    // Subir imagen si se seleccionó una nueva
    if (imagenFile) {
        try {
            const formData = new FormData();
            formData.append('imagen', imagenFile);
            
            const uploadResponse = await fetch(`${API_BASE_URL}/upload`, {
                method: 'POST',
                body: formData
            });
            
            if (uploadResponse.ok) {
                const uploadResult = await uploadResponse.json();
                imagenUrl = uploadResult.imageUrl;
            } else {
                throw new Error('Error subiendo imagen');
            }
        } catch (error) {
            console.error('Error subiendo imagen:', error);
            mostrarAlerta('Error subiendo imagen', 'error');
            return;
        }
    } else if (editandoId) {
        // Si estamos editando y no se seleccionó nueva imagen, mantener la existente
        const currentImageElement = document.querySelector('#modal-contenido p');
        if (currentImageElement && currentImageElement.textContent.includes('Imagen actual:')) {
            imagenUrl = currentImageElement.textContent.replace('Imagen actual: ', '');
        }
    }
    
    const producto = {
        nombre: document.getElementById('producto-nombre').value,
        color: document.getElementById('producto-color').value,
        talla: document.getElementById('producto-talla').value,
        precio: parseFloat(document.getElementById('producto-precio').value),
        tipo: document.getElementById('producto-tipo').value,
        cantidad: parseInt(document.getElementById('producto-cantidad').value),
        imagen: imagenUrl
    };
    
    try {
        const url = editandoId ? `${API_BASE_URL}/productos/${editandoId}` : `${API_BASE_URL}/productos`;
        const method = editandoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(producto)
        });
        
        if (response.ok) {
            cerrarModal();
            cargarProductos();
            mostrarAlerta(editandoId ? 'Producto actualizado correctamente' : 'Producto creado correctamente', 'success');
        } else {
            throw new Error('Error al guardar producto');
        }
    } catch (error) {
        console.error('Error guardando producto:', error);
        mostrarAlerta('Error al guardar producto', 'error');
    }
}

async function editarProducto(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/productos/${id}`);
        const producto = await response.json();
        mostrarFormularioProducto(producto);
    } catch (error) {
        console.error('Error cargando producto:', error);
        mostrarAlerta('Error cargando producto', 'error');
    }
}

// ==================== PEDIDOS ====================

async function cargarPedidos() {
    try {
        const response = await fetch(`${API_BASE_URL}/pedidos`);
        const pedidos = await response.json();
        
        const tbody = document.getElementById('tabla-pedidos');
        tbody.innerHTML = '';
        
        pedidos.forEach(pedido => {
            const fecha = new Date(pedido.fecha).toLocaleDateString('es-ES');
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pedido.cliente_nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pedido.producto_nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pedido.cantidad}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${fecha}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pedido.telefono || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pedido.direccion || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editarPedido(${pedido.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="confirmarEliminar('pedido', ${pedido.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando pedidos:', error);
        mostrarAlerta('Error cargando pedidos', 'error');
    }
}

async function mostrarFormularioPedido(pedido = null) {
    editandoId = pedido ? pedido.id : null;
    tipoEditando = 'pedido';
    
    // Cargar clientes y productos para los selects
    const [clientesResponse, productosResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/clientes`),
        fetch(`${API_BASE_URL}/productos`)
    ]);
    
    const clientes = await clientesResponse.json();
    const productos = await productosResponse.json();
    
    const titulo = pedido ? 'Editar Pedido' : 'Nuevo Pedido';
    document.getElementById('modal-titulo').textContent = titulo;
    
    const clientesOptions = clientes.map(cliente => 
        `<option value="${cliente.id}" ${pedido && pedido.cliente_id === cliente.id ? 'selected' : ''}>${cliente.nombre}</option>`
    ).join('');
    
    const productosOptions = productos.map(producto => 
        `<option value="${producto.id}" ${pedido && pedido.producto_id === producto.id ? 'selected' : ''}>${producto.nombre}</option>`
    ).join('');
    
    document.getElementById('modal-contenido').innerHTML = `
        <form id="form-pedido" onsubmit="guardarPedido(event)">
            <div class="space-y-4">
                <div class="form-group">
                    <label class="form-label">Cliente</label>
                    <select id="pedido-cliente" class="form-input" required>
                        <option value="">Seleccionar cliente</option>
                        ${clientesOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Producto</label>
                    <select id="pedido-producto" class="form-input" required>
                        <option value="">Seleccionar producto</option>
                        ${productosOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Cantidad</label>
                    <input type="number" id="pedido-cantidad" class="form-input" value="${pedido ? pedido.cantidad : ''}" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Fecha</label>
                    <input type="date" id="pedido-fecha" class="form-input" value="${pedido ? pedido.fecha.split('T')[0] : new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Teléfono</label>
                    <input type="tel" id="pedido-telefono" class="form-input" value="${pedido ? pedido.telefono || '' : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Dirección</label>
                    <input type="text" id="pedido-direccion" class="form-input" value="${pedido ? pedido.direccion || '' : ''}">
                </div>
            </div>
            <div class="form-buttons flex space-x-3">
                <button type="button" onclick="cerrarModal()" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-lg transition-colors">
                    Cancelar
                </button>
                <button type="submit" class="flex-1 bg-cardy-mint hover:bg-cardy-mint-dark text-white py-2 px-4 rounded-lg transition-colors">
                    ${pedido ? 'Actualizar' : 'Guardar'}
                </button>
            </div>
        </form>
    `;
    
    mostrarModal();
}

async function guardarPedido(event) {
    event.preventDefault();
    
    const pedido = {
        cliente_id: parseInt(document.getElementById('pedido-cliente').value),
        producto_id: parseInt(document.getElementById('pedido-producto').value),
        cantidad: parseInt(document.getElementById('pedido-cantidad').value),
        fecha: document.getElementById('pedido-fecha').value,
        telefono: document.getElementById('pedido-telefono').value || null,
        direccion: document.getElementById('pedido-direccion').value || null
    };
    
    try {
        const url = editandoId ? `${API_BASE_URL}/pedidos/${editandoId}` : `${API_BASE_URL}/pedidos`;
        const method = editandoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pedido)
        });
        
        if (response.ok) {
            cerrarModal();
            cargarPedidos();
            mostrarAlerta(editandoId ? 'Pedido actualizado correctamente' : 'Pedido creado correctamente', 'success');
        } else {
            throw new Error('Error al guardar pedido');
        }
    } catch (error) {
        console.error('Error guardando pedido:', error);
        mostrarAlerta('Error al guardar pedido', 'error');
    }
}

async function editarPedido(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/pedidos/${id}`);
        const pedido = await response.json();
        mostrarFormularioPedido(pedido);
    } catch (error) {
        console.error('Error cargando pedido:', error);
        mostrarAlerta('Error cargando pedido', 'error');
    }
}

// ==================== INVENTARIO ====================

async function cargarInventario() {
    try {
        const response = await fetch(`${API_BASE_URL}/inventario`);
        const inventario = await response.json();
        
        const tbody = document.getElementById('tabla-inventario');
        tbody.innerHTML = '';
        
        inventario.forEach(item => {
            const imagenDisplay = item.imagen ? `<img src="${item.imagen}" alt="Producto" class="w-8 h-8 object-cover rounded">` : 'Sin imagen';
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.nombre_producto}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${imagenDisplay}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.color}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.talla}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${item.precio}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.tipo}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.cantidad}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.proveedor_nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editarInventario(${item.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="confirmarEliminar('inventario', ${item.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando inventario:', error);
        mostrarAlerta('Error cargando inventario', 'error');
    }
}

async function mostrarFormularioInventario(item = null) {
    editandoId = item ? item.id : null;
    tipoEditando = 'inventario';
    
    // Cargar proveedores para el select
    const proveedoresResponse = await fetch(`${API_BASE_URL}/proveedores`);
    const proveedores = await proveedoresResponse.json();
    
    const titulo = item ? 'Editar Item de Inventario' : 'Nuevo Item de Inventario';
    document.getElementById('modal-titulo').textContent = titulo;
    
    const proveedoresOptions = proveedores.map(proveedor => 
        `<option value="${proveedor.id}" ${item && item.proveedor_id === proveedor.id ? 'selected' : ''}>${proveedor.nombre}</option>`
    ).join('');
    
    document.getElementById('modal-contenido').innerHTML = `
        <form id="form-inventario" onsubmit="guardarInventario(event)">
            <div class="space-y-4">
                <div class="form-group">
                    <label class="form-label">Nombre del Producto</label>
                    <input type="text" id="inventario-nombre" class="form-input" value="${item ? item.nombre_producto : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Subir Imagen</label>
                    <input type="file" id="inventario-imagen" class="form-input" accept="image/*">
                    ${item && item.imagen ? `<p class="text-sm text-gray-500 mt-1">Imagen actual: ${item.imagen}</p>` : ''}
                </div>
                <div class="form-group">
                    <label class="form-label">Color</label>
                    <input type="text" id="inventario-color" class="form-input" value="${item ? item.color : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Talla</label>
                    <input type="text" id="inventario-talla" class="form-input" value="${item ? item.talla : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Precio</label>
                    <input type="number" step="0.01" id="inventario-precio" class="form-input" value="${item ? item.precio : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tipo de Producto</label>
                    <select id="inventario-tipo" class="form-input" required>
                        <option value="">Seleccionar tipo</option>
                        <option value="Zapato" ${item && item.tipo === 'Zapato' ? 'selected' : ''}>Zapato</option>
                        <option value="Sandalia" ${item && item.tipo === 'Sandalia' ? 'selected' : ''}>Sandalia</option>
                        <option value="Bota" ${item && item.tipo === 'Bota' ? 'selected' : ''}>Bota</option>
                        <option value="Deportivo" ${item && item.tipo === 'Deportivo' ? 'selected' : ''}>Deportivo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Cantidad</label>
                    <input type="number" id="inventario-cantidad" class="form-input" value="${item ? item.cantidad : ''}" min="0" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Proveedor</label>
                    <select id="inventario-proveedor" class="form-input" required>
                        <option value="">Seleccionar proveedor</option>
                        ${proveedoresOptions}
                    </select>
                </div>
            </div>
            <div class="form-buttons flex space-x-3">
                <button type="button" onclick="cerrarModal()" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-lg transition-colors">
                    Cancelar
                </button>
                <button type="submit" class="flex-1 bg-cardy-mint hover:bg-cardy-mint-dark text-white py-2 px-4 rounded-lg transition-colors">
                    ${item ? 'Actualizar' : 'Guardar'}
                </button>
            </div>
        </form>
    `;
    
    mostrarModal();
}

async function guardarInventario(event) {
    event.preventDefault();
    
    const imagenFile = document.getElementById('inventario-imagen').files[0];
    let imagenUrl = null;
    
    // Subir imagen si se seleccionó una nueva
    if (imagenFile) {
        try {
            const formData = new FormData();
            formData.append('imagen', imagenFile);
            
            const uploadResponse = await fetch(`${API_BASE_URL}/upload`, {
                method: 'POST',
                body: formData
            });
            
            if (uploadResponse.ok) {
                const uploadResult = await uploadResponse.json();
                imagenUrl = uploadResult.imageUrl;
            } else {
                throw new Error('Error subiendo imagen');
            }
        } catch (error) {
            console.error('Error subiendo imagen:', error);
            mostrarAlerta('Error subiendo imagen', 'error');
            return;
        }
    } else if (editandoId) {
        // Si estamos editando y no se seleccionó nueva imagen, mantener la existente
        const currentImageElement = document.querySelector('#modal-contenido p');
        if (currentImageElement && currentImageElement.textContent.includes('Imagen actual:')) {
            imagenUrl = currentImageElement.textContent.replace('Imagen actual: ', '');
        }
    }
    
    const item = {
        nombre_producto: document.getElementById('inventario-nombre').value,
        imagen: imagenUrl,
        color: document.getElementById('inventario-color').value,
        talla: document.getElementById('inventario-talla').value,
        precio: parseFloat(document.getElementById('inventario-precio').value),
        tipo: document.getElementById('inventario-tipo').value,
        cantidad: parseInt(document.getElementById('inventario-cantidad').value),
        proveedor_id: parseInt(document.getElementById('inventario-proveedor').value)
    };
    
    try {
        const url = editandoId ? `${API_BASE_URL}/inventario/${editandoId}` : `${API_BASE_URL}/inventario`;
        const method = editandoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(item)
        });
        
        if (response.ok) {
            cerrarModal();
            cargarInventario();
            mostrarAlerta(editandoId ? 'Item actualizado correctamente' : 'Item creado correctamente', 'success');
        } else {
            throw new Error('Error al guardar item');
        }
    } catch (error) {
        console.error('Error guardando item:', error);
        mostrarAlerta('Error al guardar item', 'error');
    }
}

async function editarInventario(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/inventario/${id}`);
        const item = await response.json();
        mostrarFormularioInventario(item);
    } catch (error) {
        console.error('Error cargando item:', error);
        mostrarAlerta('Error cargando item', 'error');
    }
}

// ==================== FUNCIONES GENERALES ====================

// Mostrar modal
function mostrarModal() {
    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('modal').classList.add('modal-enter');
}

// Cerrar modal
function cerrarModal() {
    document.getElementById('modal').classList.add('hidden');
    editandoId = null;
    tipoEditando = null;
}

// Confirmar eliminación
function confirmarEliminar(tipo, id) {
    document.getElementById('modal-confirmacion').classList.remove('hidden');
    
    document.getElementById('btn-confirmar').onclick = function() {
        eliminarRegistro(tipo, id);
    };
}

// Cerrar modal de confirmación
function cerrarModalConfirmacion() {
    document.getElementById('modal-confirmacion').classList.add('hidden');
}

// Eliminar registro
async function eliminarRegistro(tipo, id) {
    try {
        // Construir la URL correcta según el tipo
        let url;
        switch(tipo) {
            case 'cliente':
                url = `${API_BASE_URL}/clientes/${id}`;
                break;
            case 'proveedor':
                url = `${API_BASE_URL}/proveedores/${id}`;
                break;
            case 'producto':
                url = `${API_BASE_URL}/productos/${id}`;
                break;
            case 'pedido':
                url = `${API_BASE_URL}/pedidos/${id}`;
                break;
            case 'inventario':
                url = `${API_BASE_URL}/inventario/${id}`;
                break;
            default:
                throw new Error('Tipo de registro no válido');
        }
        
        const response = await fetch(url, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            cerrarModalConfirmacion();
            
            // Recargar la tabla correspondiente
            switch(tipo) {
                case 'cliente':
                    cargarClientes();
                    break;
                case 'proveedor':
                    cargarProveedores();
                    break;
                case 'producto':
                    cargarProductos();
                    break;
                case 'pedido':
                    cargarPedidos();
                    break;
                case 'inventario':
                    cargarInventario();
                    break;
            }
            
            mostrarAlerta('Registro eliminado correctamente', 'success');
        } else {
            throw new Error('Error al eliminar registro');
        }
    } catch (error) {
        console.error('Error eliminando registro:', error);
        mostrarAlerta('Error al eliminar registro', 'error');
        cerrarModalConfirmacion();
    }
}

// Mostrar alertas
function mostrarAlerta(mensaje, tipo) {
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} fixed top-4 right-4 z-50 max-w-sm`;
    alerta.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${tipo === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2"></i>
            <span>${mensaje}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-auto text-lg">&times;</button>
        </div>
    `;
    
    document.body.appendChild(alerta);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (alerta.parentElement) {
            alerta.remove();
        }
    }, 5000);
}

// Función para enviar consulta de soporte
async function enviarSoporte(event) {
    event.preventDefault();
    
    const consulta = {
        nombre: document.getElementById('soporte-nombre').value,
        area: document.getElementById('soporte-area').value,
        tipo: document.getElementById('soporte-tipo').value,
        descripcion: document.getElementById('soporte-descripcion').value,
        fecha: new Date().toISOString()
    };
    
    // Simular envío de consulta (en un sistema real se enviaría al backend)
    console.log('Consulta de soporte enviada:', consulta);
    
    // Limpiar formulario
    document.getElementById('form-soporte').reset();
    
    // Mostrar mensaje de confirmación
    mostrarAlerta('Consulta enviada correctamente. Te contactaremos pronto.', 'success');
}