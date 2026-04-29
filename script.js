// Array para almacenar los items
let items = [];
let editandoId = null;
let itemAEliminar = null;

// Lista de rubros predefinidos
let rubrosPredefinidos = [
    "Cañería",
    "Accesorios",
    "Llave de paso",
    "Varios",
    "Ventilación",
    "Complementos",
    "Mano de obra",
    "Artefactos"
];

// Función para formatear números a español
function formatearNumero(numero, decimales = 2) {
    if (isNaN(numero)) return '0,00';
    const redondeado = Number(numero).toFixed(decimales);
    const partes = redondeado.split('.');
    let parteEntera = partes[0];
    const parteDecimal = partes[1];
    parteEntera = parteEntera.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${parteEntera},${parteDecimal}`;
}

// Función para convertir de formato español a número
function convertirANumero(valor) {
    if (typeof valor === 'number') return valor;
    let limpio = String(valor).replace(/\./g, '');
    limpio = limpio.replace(/,/g, '.');
    const numero = parseFloat(limpio);
    return isNaN(numero) ? 0 : numero;
}

// Cargar rubros guardados
function cargarRubros() {
    const saved = localStorage.getItem('rubros_predefinidos');
    if (saved) {
        rubrosPredefinidos = JSON.parse(saved);
    }
    actualizarDatalist();
}

function guardarRubros() {
    localStorage.setItem('rubros_predefinidos', JSON.stringify(rubrosPredefinidos));
    actualizarDatalist();
}

function actualizarDatalist() {
    const datalist = document.getElementById('rubrosList');
    if (datalist) {
        datalist.innerHTML = '';
        rubrosPredefinidos.forEach(rubro => {
            const option = document.createElement('option');
            option.value = rubro;
            datalist.appendChild(option);
        });
    }
}

function agregarRubro() {
    const nuevoRubro = document.getElementById('nuevoRubro').value.trim();
    if (!nuevoRubro) {
        alert('Por favor ingrese un nombre de rubro');
        return;
    }
    if (rubrosPredefinidos.includes(nuevoRubro)) {
        alert('Este rubro ya existe en la lista');
        return;
    }
    rubrosPredefinidos.push(nuevoRubro);
    rubrosPredefinidos.sort();
    guardarRubros();
    document.getElementById('nuevoRubro').value = '';
    mostrarListaRubros();
}

function eliminarRubro(rubro) {
    if (confirm(`¿Está seguro de eliminar el rubro "${rubro}"?`)) {
        rubrosPredefinidos = rubrosPredefinidos.filter(r => r !== rubro);
        guardarRubros();
        mostrarListaRubros();
    }
}

function mostrarListaRubros() {
    const container = document.getElementById('listaRubros');
    if (container) {
        container.innerHTML = '';
        rubrosPredefinidos.forEach(rubro => {
            const div = document.createElement('div');
            div.className = 'rubro-item';
            div.innerHTML = `
                <span class="rubro-nombre">${rubro}</span>
                <button class="btn-eliminar-rubro" onclick="eliminarRubro('${rubro.replace(/'/g, "\\'")}')">Eliminar</button>
            `;
            container.appendChild(div);
        });
    }
}

function gestionarRubros() {
    mostrarListaRubros();
    document.getElementById('modalRubros').style.display = 'flex';
}

function cerrarModalRubros() {
    document.getElementById('modalRubros').style.display = 'none';
    document.getElementById('nuevoRubro').value = '';
}

function cargarDatos() {
    const saved = localStorage.getItem('presupuesto_items_v6');
    if (saved) {
        items = JSON.parse(saved);
        renderizarTabla();
        actualizarTotales();
    }
}

function guardarDatos() {
    localStorage.setItem('presupuesto_items_v6', JSON.stringify(items));
}

function agruparPorRubro() {
    const grupos = {};
    items.forEach((item, index) => {
        if (!grupos[item.rubro]) {
            grupos[item.rubro] = [];
        }
        grupos[item.rubro].push({...item, indexOriginal: index});
    });
    return grupos;
}

function calcularSubtotalRubro(rubro) {
    return rubro.reduce((sum, item) => sum + (item.cantidad * item.precioUnitario), 0);
}

// Renderizar tabla - VERSIÓN CORREGIDA
function renderizarTabla() {
    const tbody = document.getElementById('tablaBody');
    tbody.innerHTML = '';
    
    const grupos = agruparPorRubro();
    
    for (const [nombreRubro, rubroItems] of Object.entries(grupos)) {
        const subtotalRubro = calcularSubtotalRubro(rubroItems);
        const cantidadItems = rubroItems.length;
        
        rubroItems.forEach((item, idx) => {
            const fila = tbody.insertRow();
            const precioTotal = item.cantidad * item.precioUnitario;
            const indexOriginal = item.indexOriginal;
            
            // Columna 0: RUBRO (solo en primera fila)
            const celdaRubro = fila.insertCell(0);
            if (idx === 0) {
                celdaRubro.textContent = nombreRubro;
                celdaRubro.rowSpan = cantidadItems;
                celdaRubro.style.backgroundColor = '#e8eaf6';
                celdaRubro.style.fontWeight = 'bold';
                celdaRubro.style.verticalAlign = 'middle';
            } else {
                celdaRubro.style.display = 'none';
            }
            
            // Columna 1: DETALLE
            fila.insertCell(1).textContent = item.detalle;
            
            // Columna 2: UNIDAD
            fila.insertCell(2).textContent = item.unidad;
            
            // Columna 3: CANTIDAD
            fila.insertCell(3).textContent = formatearNumero(item.cantidad, 2);
            
            // Columna 4: PRECIO UNITARIO
            fila.insertCell(4).textContent = `$ ${formatearNumero(item.precioUnitario)}`;
            
            // Columna 5: PRECIO TOTAL
            fila.insertCell(5).textContent = `$ ${formatearNumero(precioTotal)}`;
            
            // Columna 6: SUBTOTAL RUBRO (solo en primera fila)
            const celdaSubtotal = fila.insertCell(6);
            if (idx === 0) {
                celdaSubtotal.textContent = `$ ${formatearNumero(subtotalRubro)}`;
                celdaSubtotal.rowSpan = cantidadItems;
                celdaSubtotal.style.backgroundColor = '#e8eaf6';
                celdaSubtotal.style.fontWeight = 'bold';
                celdaSubtotal.style.color = '#667eea';
                celdaSubtotal.style.verticalAlign = 'middle';
            } else {
                celdaSubtotal.style.display = 'none';
            }
            
            // Columna 7: ACCIONES
            const acciones = fila.insertCell(7);
            acciones.className = 'action-buttons';
            acciones.innerHTML = `
                <button class="btn-edit" onclick="editarItem(${indexOriginal})">✏️ Editar</button>
                <button class="btn-delete" onclick="mostrarModalEliminar(${indexOriginal})">🗑️ Eliminar</button>
            `;
        });
    }
    
    guardarDatos();
}

function agregarItem() {
    const rubro = document.getElementById('rubro').value.trim();
    const detalle = document.getElementById('detalle').value.trim();
    const unidad = document.getElementById('unidad').value;
    const cantidad = convertirANumero(document.getElementById('cantidad').value);
    const precioUnitario = convertirANumero(document.getElementById('precioUnitario').value);
    
    if (!rubro || !detalle || isNaN(cantidad) || isNaN(precioUnitario) || cantidad <= 0 || precioUnitario <= 0) {
        alert('Por favor complete todos los campos correctamente');
        return;
    }
    
    if (!rubrosPredefinidos.includes(rubro)) {
        if (confirm(`El rubro "${rubro}" no está en la lista. ¿Desea agregarlo a la lista de rubros predefinidos?`)) {
            rubrosPredefinidos.push(rubro);
            rubrosPredefinidos.sort();
            guardarRubros();
        }
    }
    
    if (editandoId !== null) {
        items[editandoId] = {
            rubro: rubro,
            detalle: detalle,
            unidad: unidad,
            cantidad: cantidad,
            precioUnitario: precioUnitario
        };
        editandoId = null;
        document.getElementById('btnAgregar').textContent = '➕ Agregar Item';
        document.getElementById('btnCancelar').style.display = 'none';
    } else {
        items.push({
            rubro: rubro,
            detalle: detalle,
            unidad: unidad,
            cantidad: cantidad,
            precioUnitario: precioUnitario
        });
    }
    
    document.getElementById('rubro').value = '';
    document.getElementById('detalle').value = '';
    document.getElementById('unidad').value = 'm';
    document.getElementById('cantidad').value = '';
    document.getElementById('precioUnitario').value = '';
    
    renderizarTabla();
    actualizarTotales();
}

function editarItem(index) {
    const item = items[index];
    document.getElementById('rubro').value = item.rubro;
    document.getElementById('detalle').value = item.detalle;
    document.getElementById('unidad').value = item.unidad;
    document.getElementById('cantidad').value = formatearNumero(item.cantidad, 2);
    document.getElementById('precioUnitario').value = formatearNumero(item.precioUnitario);
    
    editandoId = index;
    document.getElementById('btnAgregar').textContent = '✏️ Actualizar Item';
    document.getElementById('btnCancelar').style.display = 'inline-block';
    
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

function cancelarEdicion() {
    editandoId = null;
    document.getElementById('btnAgregar').textContent = '➕ Agregar Item';
    document.getElementById('btnCancelar').style.display = 'none';
    document.getElementById('rubro').value = '';
    document.getElementById('detalle').value = '';
    document.getElementById('unidad').value = 'm';
    document.getElementById('cantidad').value = '';
    document.getElementById('precioUnitario').value = '';
}

function mostrarModalEliminar(index) {
    itemAEliminar = index;
    document.getElementById('modal').style.display = 'flex';
}

function confirmarEliminacion() {
    if (itemAEliminar !== null) {
        items.splice(itemAEliminar, 1);
        renderizarTabla();
        actualizarTotales();
        itemAEliminar = null;
    }
    cerrarModal();
}

function cerrarModal() {
    document.getElementById('modal').style.display = 'none';
    itemAEliminar = null;
}

function calcularTotales() {
    const costoDirecto = items.reduce((sum, item) => sum + (item.cantidad * item.precioUnitario), 0);
    const direccionTecnica = costoDirecto * 0.04;
    const proyecto = costoDirecto * 0.04;
    const subtotalA = costoDirecto + direccionTecnica + proyecto;
    const gastoGeneral = subtotalA * 0.10;
    const beneficios = subtotalA * 0.10;
    const subtotalB = subtotalA + gastoGeneral + beneficios;
    const iva = subtotalB * 0.21;
    const total = subtotalB + iva;
    
    return { costoDirecto, direccionTecnica, proyecto, subtotalA, gastoGeneral, beneficios, subtotalB, iva, total };
}

function actualizarTotales() {
    const totales = calcularTotales();
    const totalesDiv = document.getElementById('totales');
    if (totalesDiv) {
        totalesDiv.innerHTML = `
            <div class="total-item"><span class="total-label">💰 Costo Directo:</span><span class="total-value">$ ${formatearNumero(totales.costoDirecto)}</span></div>
            <div class="total-item"><span class="total-label">📐 Dirección Técnica (4%):</span><span class="total-value">$ ${formatearNumero(totales.direccionTecnica)}</span></div>
            <div class="total-item"><span class="total-label">📋 Proyecto (4%):</span><span class="total-value">$ ${formatearNumero(totales.proyecto)}</span></div>
            <div class="total-item"><span class="total-label">📊 Subtotal A:</span><span class="total-value">$ ${formatearNumero(totales.subtotalA)}</span></div>
            <div class="total-item"><span class="total-label">⚙️ Gastos Generales (10%):</span><span class="total-value">$ ${formatearNumero(totales.gastoGeneral)}</span></div>
            <div class="total-item"><span class="total-label">🎯 Beneficios (10%):</span><span class="total-value">$ ${formatearNumero(totales.beneficios)}</span></div>
            <div class="total-item"><span class="total-label">📈 Subtotal B:</span><span class="total-value">$ ${formatearNumero(totales.subtotalB)}</span></div>
            <div class="total-item"><span class="total-label">🧾 IVA (21%):</span><span class="total-value">$ ${formatearNumero(totales.iva)}</span></div>
            <div class="total-item final-total"><span class="total-label">🏆 TOTAL PRESUPUESTO:</span><span class="total-value">$ ${formatearNumero(totales.total)}</span></div>
        `;
    }
}

function limpiarTodo() {
    if (confirm('¿Está seguro de eliminar TODOS los items?')) {
        items = [];
        renderizarTabla();
        actualizarTotales();
        cancelarEdicion();
    }
}

async function generarPDF() {
    if (items.length === 0) {
        alert('No hay items para generar el PDF');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('COMPUTO Y PRESUPUESTO', 14, 20);
    doc.setFontSize(10);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-AR')}`, 14, 30);
    
    const grupos = agruparPorRubro();
    const tableData = [];
    
    for (const [nombreRubro, rubroItems] of Object.entries(grupos)) {
        const subtotalRubro = calcularSubtotalRubro(rubroItems);
        
        rubroItems.forEach((item, idx) => {
            const precioTotal = item.cantidad * item.precioUnitario;
            
            if (idx === 0) {
                tableData.push([
                    nombreRubro,
                    item.detalle,
                    item.unidad,
                    formatearNumero(item.cantidad, 2),
                    `$ ${formatearNumero(item.precioUnitario)}`,
                    `$ ${formatearNumero(precioTotal)}`,
                    `$ ${formatearNumero(subtotalRubro)}`
                ]);
            } else {
                tableData.push([
                    '',
                    item.detalle,
                    item.unidad,
                    formatearNumero(item.cantidad, 2),
                    `$ ${formatearNumero(item.precioUnitario)}`,
                    `$ ${formatearNumero(precioTotal)}`,
                    ''
                ]);
            }
        });
    }
    
    doc.autoTable({
        startY: 40,
        head: [['Rubro', 'Detalle', 'Unidad', 'Cantidad', 'Precio Unitario', 'Precio Total', 'Subtotal Rubro']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [102, 126, 234], textColor: 255 }
    });
    
    const totales = calcularTotales();
    let y = doc.lastAutoTable.finalY + 10;
    
    doc.setFontSize(10);
    doc.text(`Costo Directo: $ ${formatearNumero(totales.costoDirecto)}`, 14, y);
    doc.text(`Dirección Técnica 4%: $ ${formatearNumero(totales.direccionTecnica)}`, 14, y + 7);
    doc.text(`Proyecto 4%: $ ${formatearNumero(totales.proyecto)}`, 14, y + 14);
    doc.text(`Subtotal A: $ ${formatearNumero(totales.subtotalA)}`, 14, y + 21);
    doc.text(`Gastos Generales 10%: $ ${formatearNumero(totales.gastoGeneral)}`, 14, y + 28);
    doc.text(`Beneficios 10%: $ ${formatearNumero(totales.beneficios)}`, 14, y + 35);
    doc.text(`Subtotal B: $ ${formatearNumero(totales.subtotalB)}`, 14, y + 42);
    doc.text(`IVA 21%: $ ${formatearNumero(totales.iva)}`, 14, y + 49);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`TOTAL PRESUPUESTO: $ ${formatearNumero(totales.total)}`, 14, y + 60);
    
    doc.save(`presupuesto_${new Date().toISOString().split('T')[0]}.pdf`);
}

// Eventos para formateo automático
document.addEventListener('DOMContentLoaded', function() {
    const cantidadInput = document.getElementById('cantidad');
    const precioInput = document.getElementById('precioUnitario');
    
    if (cantidadInput) {
        cantidadInput.addEventListener('blur', function() {
            if (this.value.trim() !== '') {
                let valor = convertirANumero(this.value);
                if (!isNaN(valor) && valor > 0) {
                    this.value = formatearNumero(valor, 2);
                }
            }
        });
    }
    
    if (precioInput) {
        precioInput.addEventListener('blur', function() {
            if (this.value.trim() !== '') {
                let valor = convertirANumero(this.value);
                if (!isNaN(valor) && valor > 0) {
                    this.value = formatearNumero(valor);
                }
            }
        });
    }
});

window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (modal && event.target === modal) {
        cerrarModal();
    }
    const modalRubros = document.getElementById('modalRubros');
    if (modalRubros && event.target === modalRubros) {
        cerrarModalRubros();
    }
}

// Inicializar
cargarRubros();
cargarDatos();