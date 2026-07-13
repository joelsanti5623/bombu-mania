let carrito = [];

// Agregar selector de cantidad a cada producto
document.querySelectorAll('.btn-agregar').forEach(boton => {
    const selector = document.createElement('div');
    selector.className = 'selector-cantidad';
    selector.innerHTML = `
        <button type="button" class="btn-cantidad btn-restar">-</button>
        <span class="cantidad-valor">1</span>
        <button type="button" class="btn-cantidad btn-sumar">+</button>
    `;
    boton.parentNode.insertBefore(selector, boton);
});

// Botones de sumar/restar cantidad
document.querySelectorAll('.selector-cantidad').forEach(selector => {
    const valor = selector.querySelector('.cantidad-valor');
    const btnRestar = selector.querySelector('.btn-restar');
    const btnSumar = selector.querySelector('.btn-sumar');
    const boton = selector.nextElementSibling;
    const card = selector.closest('.card-producto');
    const precioSpan = card.querySelector('.precio');
    const sufijo = precioSpan.textContent.includes('c/u') ? ' c/u' : '';
    const precioUnitario = parseInt(boton.dataset.precio);

    function actualizarPrecioMostrado() {
        const cantidad = parseInt(valor.textContent);
        precioSpan.textContent = `$${(precioUnitario * cantidad).toLocaleString()}${sufijo}`;
    }

    btnSumar.addEventListener('click', () => {
        valor.textContent = parseInt(valor.textContent) + 1;
        actualizarPrecioMostrado();
    });

    btnRestar.addEventListener('click', () => {
        const actual = parseInt(valor.textContent);
        if (actual > 1) {
            valor.textContent = actual - 1;
            actualizarPrecioMostrado();
        }
    });
});

// Agregar producto al carrito (con la cantidad elegida)
document.querySelectorAll('.btn-agregar').forEach(boton => {
    boton.addEventListener('click', () => {
        const producto = boton.dataset.producto;
        const precioUnitario = parseInt(boton.dataset.precio);
        const selector = boton.parentNode.querySelector('.selector-cantidad');
        const cantidad = parseInt(selector.querySelector('.cantidad-valor').textContent);

        const existente = carrito.find(item => item.producto === producto);
        if (existente) {
            existente.cantidad += cantidad;
        } else {
            carrito.push({ producto, precioUnitario, cantidad });
        }

        selector.querySelector('.cantidad-valor').textContent = '1';
        actualizarCarrito();
    });
});

function actualizarCarrito() {
    const lista = document.getElementById('lista-carrito');
    const totalSpan = document.getElementById('total-carrito');

    lista.innerHTML = '';
    let total = 0;

    carrito.forEach((item, index) => {
        const subtotal = item.precioUnitario * item.cantidad;
        total += subtotal;
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.producto} x${item.cantidad} - $${subtotal.toLocaleString()}</span>
            <button class="btn-quitar" data-index="${index}">✕</button>
        `;
        lista.appendChild(li);
    });

    totalSpan.textContent = total.toLocaleString();

    document.querySelectorAll('.btn-quitar').forEach(boton => {
        boton.addEventListener('click', () => {
            const index = parseInt(boton.dataset.index);
            carrito.splice(index, 1);
            actualizarCarrito();
        });
    });
}

// Enviar pedido por WhatsApp
document.getElementById('form-pedido').addEventListener('submit', (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
        alert('Agrega al menos un producto antes de enviar el pedido');
        return;
    }

    const nombre = document.getElementById('nombre-cliente').value;
    const direccion = document.getElementById('direccion-cliente').value;
    const notas = document.getElementById('notas-cliente').value;
    const codigoPedido = 'BM-' + Math.floor(1000 + Math.random() * 9000);

    let mensaje = `¡Hola Bombu-mania! Quiero hacer un pedido (código ${codigoPedido}):\n\n`;
    carrito.forEach(item => {
        mensaje += `- ${item.producto} x${item.cantidad}: $${(item.precioUnitario * item.cantidad).toLocaleString()}\n`;
    });

    const total = carrito.reduce((sum, item) => sum + (item.precioUnitario * item.cantidad), 0);

    mensaje += `\nTotal: $${total.toLocaleString()}\n\n`;
    mensaje += `Nombre: ${nombre}\n`;
    mensaje += `Dirección: ${direccion}\n`;
    if (notas) mensaje += `Notas: ${notas}\n`;
    guardarPedido({ codigo: codigoPedido, nombre, total, fecha: new Date().toLocaleDateString(), estado: 'Pendiente' });
    const numeroWhatsapp = "573244212293";
    const url = `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(mensaje)}`;
    alert(`¡Pedido enviado! Tu código de seguimiento es: ${codigoPedido}\nGuárdalo para consultar el estado de tu pedido.`);

    window.open(url, '_blank');
});

// PANEL ADMIN
const CONTRASEÑA_ADMIN = "12345";

const btnAdmin = document.getElementById('btn-admin');
const modalPassword = document.getElementById('modal-password');
const panelAdmin = document.getElementById('panel-admin');
const inputPassword = document.getElementById('input-password');
const btnConfirmarPassword = document.getElementById('btn-confirmar-password');
const errorPassword = document.getElementById('error-password');
const btnCerrarAdmin = document.getElementById('btn-cerrar-admin');

btnAdmin.addEventListener('click', () => {
    modalPassword.classList.remove('oculto');
});

btnConfirmarPassword.addEventListener('click', () => {
    if (inputPassword.value === CONTRASEÑA_ADMIN) {
        modalPassword.classList.add('oculto');
        inputPassword.value = '';
        errorPassword.textContent = '';
        panelAdmin.classList.remove('oculto');
        actualizarPanelAdmin();
    } else {
        errorPassword.textContent = 'Contraseña incorrecta';
    }
});

btnCerrarAdmin.addEventListener('click', () => {
    panelAdmin.classList.add('oculto');
});

// Guardar gastos e ingresos en localStorage
function obtenerGastos() {
    const gastos = localStorage.getItem('gastos-bombumania');
    return gastos ? JSON.parse(gastos) : [];
}

function guardarGastos(gastos) {
    localStorage.setItem('gastos-bombumania', JSON.stringify(gastos));
}

function obtenerPedidos() {
    const pedidos = localStorage.getItem('pedidos-bombumania');
    return pedidos ? JSON.parse(pedidos) : [];
}

function guardarPedido(pedido) {
    const pedidos = obtenerPedidos();
    pedidos.push(pedido);
    localStorage.setItem('pedidos-bombumania', JSON.stringify(pedidos));
}

// Agregar gasto
document.getElementById('btn-agregar-gasto').addEventListener('click', () => {
    const nombre = document.getElementById('nombre-gasto').value;
    const valor = parseInt(document.getElementById('valor-gasto').value);

    if (!nombre || !valor) {
        alert('Completa la descripción y el valor del gasto');
        return;
    }

    const gastos = obtenerGastos();
    gastos.push({ nombre, valor });
    guardarGastos(gastos);

    document.getElementById('nombre-gasto').value = '';
    document.getElementById('valor-gasto').value = '';

    actualizarPanelAdmin();
});

// Actualizar todo el panel
function actualizarPanelAdmin() {
    const gastos = obtenerGastos();
    const pedidos = obtenerPedidos();

    const totalGastos = gastos.reduce((sum, g) => sum + g.valor, 0);
    const totalIngresos = pedidos.reduce((sum, p) => sum + p.total, 0);
    const ganancia = totalIngresos - totalGastos;

    document.getElementById('total-gastos').textContent = `$${totalGastos.toLocaleString()}`;
    document.getElementById('total-ingresos').textContent = `$${totalIngresos.toLocaleString()}`;
    document.getElementById('total-ganancia').textContent = `$${ganancia.toLocaleString()}`;

    const listaGastos = document.getElementById('lista-gastos');
    listaGastos.innerHTML = '';
    gastos.forEach(g => {
        const li = document.createElement('li');
        li.textContent = `${g.nombre}: $${g.valor.toLocaleString()}`;
        listaGastos.appendChild(li);
    });

    const listaPedidos = document.getElementById('lista-pedidos');
    listaPedidos.innerHTML = '';
    pedidos.forEach((p, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div>${p.codigo} - ${p.nombre} - $${p.total.toLocaleString()} (${p.fecha})</div>
            <select class="select-estado" data-index="${index}">
                <option value="Pendiente" ${p.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                <option value="Confirmado" ${p.estado === 'Confirmado' ? 'selected' : ''}>Confirmado</option>
                <option value="En camino" ${p.estado === 'En camino' ? 'selected' : ''}>En camino</option>
                <option value="Entregado" ${p.estado === 'Entregado' ? 'selected' : ''}>Entregado</option>
            </select>
        `;
        listaPedidos.appendChild(li);
    });

    document.querySelectorAll('.select-estado').forEach(select => {
        select.addEventListener('change', () => {
            const index = parseInt(select.dataset.index);
            const pedidosActuales = obtenerPedidos();
            pedidosActuales[index].estado = select.value;
            localStorage.setItem('pedidos-bombumania', JSON.stringify(pedidosActuales));
        });
    });
    dibujarGrafica(pedidos);
}

let graficaVentas = null;

function dibujarGrafica(pedidos) {
    const ventasPorDia = {};

    pedidos.forEach(p => {
        if (ventasPorDia[p.fecha]) {
            ventasPorDia[p.fecha] += p.total;
        } else {
            ventasPorDia[p.fecha] = p.total;
        }
    });

    const fechas = Object.keys(ventasPorDia);
    const totales = Object.values(ventasPorDia);

    const ctx = document.getElementById('grafica-ventas');

    if (graficaVentas) {
        graficaVentas.destroy();
    }

   graficaVentas = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: fechas,
            datasets: [{
                label: 'Ventas ($)',
                data: totales,
                backgroundColor: '#FAC775',
                barThickness: 60
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    ticks: { color: '#f1f1f1' },
                    grid: { color: '#444' }
                },
                x: {
                    ticks: { color: '#f1f1f1' },
                    grid: { color: '#444' }
                }
            }
        }
    });
}
// CONSULTAR ESTADO DEL PEDIDO
document.getElementById('btn-consultar').addEventListener('click', () => {
    const codigo = document.getElementById('input-codigo').value.trim().toUpperCase();
    const resultado = document.getElementById('resultado-consulta');
    const pedidos = obtenerPedidos();

    const pedidoEncontrado = pedidos.find(p => p.codigo === codigo);

    if (pedidoEncontrado) {
        resultado.textContent = `Tu pedido está: ${pedidoEncontrado.estado}`;
        resultado.className = 'resultado-consulta encontrado';
    } else {
        resultado.textContent = 'No encontramos un pedido con ese código';
        resultado.className = 'resultado-consulta no-encontrado';
    }
});

// CURSOR ANIMADO CON ESTELA
const canvasCursor = document.getElementById('cursor-canvas');
const ctxCursor = canvasCursor.getContext('2d');
let puntos = [];

function ajustarCanvas() {
    canvasCursor.width = window.innerWidth;
    canvasCursor.height = window.innerHeight;
}
ajustarCanvas();
window.addEventListener('resize', ajustarCanvas);

window.addEventListener('mousemove', (e) => {
    puntos.push({ x: e.clientX, y: e.clientY, vida: 1 });
});

function animarCursor() {
    ctxCursor.clearRect(0, 0, canvasCursor.width, canvasCursor.height);

    puntos.forEach((p, index) => {
        ctxCursor.beginPath();
        ctxCursor.arc(p.x, p.y, 8 * p.vida, 0, Math.PI * 2);
        ctxCursor.fillStyle = `rgba(250, 199, 117, ${p.vida})`;
        ctxCursor.fill();
        p.vida -= 0.05;
    });

    puntos = puntos.filter(p => p.vida > 0);

    requestAnimationFrame(animarCursor);
}
animarCursor();

// FONDO ANIMADO - PARTÍCULAS DORADAS
const canvasFondo = document.getElementById('fondo-particulas');
const ctxFondo = canvasFondo.getContext('2d');
let particulas = [];

function ajustarCanvasFondo() {
    canvasFondo.width = window.innerWidth;
    canvasFondo.height = window.innerHeight;
}
ajustarCanvasFondo();
window.addEventListener('resize', ajustarCanvasFondo);

for (let i = 0; i < 60; i++) {
    particulas.push({
        x: Math.random() * canvasFondo.width,
        y: Math.random() * canvasFondo.height,
        radio: Math.random() * 2 + 1,
        velocidadY: Math.random() * 0.5 + 0.2,
        opacidad: Math.random() * 0.5 + 0.2
    });
}

function animarParticulas() {
    ctxFondo.clearRect(0, 0, canvasFondo.width, canvasFondo.height);

    particulas.forEach(p => {
        ctxFondo.beginPath();
        ctxFondo.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctxFondo.fillStyle = `rgba(250, 199, 117, ${p.opacidad})`;
        ctxFondo.fill();

        p.y -= p.velocidadY;
        if (p.y < 0) {
            p.y = canvasFondo.height;
            p.x = Math.random() * canvasFondo.width;
        }
    });

    requestAnimationFrame(animarParticulas);
}
animarParticulas();

// FONDO ANIMADO - DULCES FLOTANDO
const contenedorDulces = document.getElementById('fondo-dulces');
const emojisDulces = ['🍬', '🍭', '🍫', '🍡'];

for (let i = 0; i < 15; i++) {
     const dulce = document.createElement('div');
    dulce.className = 'dulce-flotante';
    dulce.textContent = emojisDulces[Math.floor(Math.random() * emojisDulces.length)];
    dulce.style.left = Math.random() * 100 + '%';
    dulce.style.animationDuration = (Math.random() * 15 + 10) + 's';
    dulce.style.animationDelay = (Math.random() * 10) + 's';
    contenedorDulces.appendChild(dulce);
}

// PERSONALIZA TU PEDIDO
document.getElementById('btn-agregar-personalizado').addEventListener('click', () => {
    const sabores = document.getElementById('sabores-personalizados').value.trim();
    const boton = document.getElementById('btn-agregar-personalizado');
    const precioUnitario = parseInt(boton.dataset.precio);
    const selector = boton.parentNode.querySelector('.selector-cantidad');
    const cantidad = parseInt(selector.querySelector('.cantidad-valor').textContent);

    if (!sabores) {
        alert('Escribe qué sabores quieres antes de agregar');
        return;
    }

    const producto = `Personalizado (${sabores})`;
    carrito.push({ producto, precioUnitario, cantidad });

    document.getElementById('sabores-personalizados').value = '';
    selector.querySelector('.cantidad-valor').textContent = '1';
    actualizarCarrito();
});