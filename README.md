# FÁBRICA CARDY - Sistema de Inventario

## ¿Qué hace el proyecto?

FÁBRICA CARDY es un sistema de inventario diseñado para una fábrica de calzado. Este MVP (Producto Mínimo Viable) académico permite gestionar de manera sencilla toda la información relacionada con la producción y venta de zapatos.

### Funcionalidades principales:

- **Clientes**: Registrar, editar y eliminar información de clientes
- **Proveedores**: Gestionar datos de proveedores y empresas
- **Productos**: Crear catálogo de productos con imágenes, precios y características
- **Pedidos**: Administrar pedidos de clientes con fechas y cantidades
- **Inventario**: Controlar stock y cantidades disponibles

### Características del sistema:

- Funciona completamente en local (sin internet)
- No requiere login ni autenticación
- Interfaz web fácil de usar
- Base de datos SQLite integrada
- Subida de imágenes para productos

## ¿Cómo instalarlo y ejecutarlo?

### Requisitos previos:

- Node.js (versión 14 o superior)
- npm (incluido con Node.js)

### Pasos de instalación:

1. **Descargar el proyecto**
   ```
   Descomprimir el archivo del proyecto en una carpeta
   ```

2. **Abrir terminal en la carpeta del proyecto**
   ```
   cd fabrica-cardy
   ```

3. **Instalar dependencias**
   ```
   npm install
   ```

4. **Ejecutar el servidor**
   ```
   npm start
   ```

5. **Abrir el navegador**
   ```
   Ir a: http://localhost:3000
   ```

### ¡Listo! El sistema ya está funcionando.

## ¿Cómo probar el MVP?

### 1. Agregar información:

**Clientes:**
- Ir a la sección "Clientes"
- Hacer clic en "Nuevo Cliente"
- Llenar los campos: nombre, teléfono, etc.
- Guardar

**Proveedores:**
- Ir a "Proveedores"
- Hacer clic en "Nuevo Proveedor"
- Completar nombre, empresa, contacto
- Guardar

**Productos:**
- Ir a "Producto"
- Hacer clic en "Nuevo Producto"
- Agregar nombre, color, talla, precio
- Subir una imagen (opcional)
- Guardar

**Inventario:**
- Ir a "Inventario"
- Hacer clic en "Agregar"
- Seleccionar producto y proveedor
- Definir cantidad disponible
- Guardar

**Pedidos:**
- Ir a "Pedidos"
- Hacer clic en "Nuevo Pedido"
- Seleccionar cliente y producto
- Indicar cantidad y fecha
- Guardar

### 2. Editar información:

- En cualquier tabla, hacer clic en el ícono de editar (lápiz)
- Modificar los datos necesarios
- Guardar cambios

### 3. Eliminar registros:

- En cualquier tabla, hacer clic en el ícono de eliminar (basura)
- Confirmar la eliminación
- El registro se borrará permanentemente

### 4. Verificar funcionamiento:

- Comprobar que los datos aparecen en las tablas
- Verificar que las imágenes se muestran correctamente
- Probar la navegación entre secciones
- Confirmar que los cambios se guardan correctamente

