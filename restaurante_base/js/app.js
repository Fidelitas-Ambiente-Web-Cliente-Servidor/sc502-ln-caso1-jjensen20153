const menu = [
  { nombre: 'Bruschetta Clásica',     descripcion: 'Pan tostado con tomate y albahaca fresca',    precio: 4500,  categoria: 'Entrada'      },
  { nombre: 'Tabla de Quesos',         descripcion: 'Selección de quesos importados con mermelada', precio: 7800,  categoria: 'Entrada'      },
  { nombre: 'Lomo al Vino Tinto',      descripcion: 'Lomo de res en reducción de vino tinto',       precio: 15500, categoria: 'Plato Fuerte' },
  { nombre: 'Pasta Carbonara',         descripcion: 'Pasta con tocino, huevo y queso parmesano',    precio: 10200, categoria: 'Plato Fuerte' },
  { nombre: 'Salmón a la Plancha',     descripcion: 'Filete de salmón con vegetales al vapor',      precio: 13800, categoria: 'Plato Fuerte' },
  { nombre: 'Tiramisú',               descripcion: 'Postre italiano con café y mascarpone',          precio: 5200,  categoria: 'Postre'       },
  { nombre: 'Cheesecake de Maracuyá', descripcion: 'Cheesecake cremoso con coulis de maracuyá',    precio: 4800,  categoria: 'Postre'       },
];

/* Arreglo en memoria donde guardamos las reservas que el usuario va creando. 
Lo usamos para poder recalcular el resumen (total personas, reserva mayor, etc.) */
const reservas = [];

// Referencias a elementos del DOM que se usarán varias veces

const contenedorMenu = document.getElementById('contenedor-menu');
const botonesFiltro = document.querySelectorAll('.btn-filtro');
const btnEnviar = document.getElementById('btn-enviar');
const cuerpoTablaReservas = document.getElementById('cuerpo-tabla-reservas');

/*Función: renderMenu()
Dibuja en el DOM las cartas de los platillos recibidas. Cada tarjeta se construye con createElement.*/
function renderMenu(listaPlatillos = menu) {
  contenedorMenu.innerHTML = '';

  listaPlatillos.forEach((platillo) => {
//Columna de Bootstrap para el grid responsive
    const columna = document.createElement('div');
    columna.className = 'col-12 col-md-6 col-lg-4';

    //Tarjeta del platillo
    const card = document.createElement('div');
    card.className = 'card-plato';

    const titulo = document.createElement('h3');
    titulo.textContent = platillo.nombre;
 
    const descripcion = document.createElement('p');
    descripcion.className = 'descripcion';
    descripcion.textContent = platillo.descripcion;
 
    const precio = document.createElement('p');
    precio.className = 'precio';
    // Formateamos el precio en colones
    precio.textContent = `₡${platillo.precio.toLocaleString('es-CR')}`;
 
    const categoria = document.createElement('span');
    categoria.className = 'categoria';
    categoria.textContent = platillo.categoria;
 
    // Armamos la tarjeta
    card.appendChild(titulo);
    card.appendChild(descripcion);
    card.appendChild(precio);
    card.appendChild(categoria);
 
    columna.appendChild(card);
    contenedorMenu.appendChild(columna);
  });
}

/*Función: filtrarCategoria(categoria)
Esta función filtra el array "menu" según la categoría recibida y vuelve a renderizar solo esos platillos.
Si la categoría es 'Todos', muestra el menú completo.
También se encarga de marcar el botón activo.*/
function filtrarCategoria(categoria) {
  botonesFiltro.forEach((boton) => {
    boton.classList.toggle('activo', boton.dataset.categoria === categoria);
  });
 
  if (categoria === 'Todos') {
    renderMenu(menu);
  } else {
    const platillosFiltrados = menu.filter((p) => p.categoria === categoria);
    renderMenu(platillosFiltrados);
  }
}
 
// Asignamos el evento de clic a cada botón de filtro
botonesFiltro.forEach((boton) => {
  boton.addEventListener('click', () => filtrarCategoria(boton.dataset.categoria));
});

// Expresión regular para validar correo electrónico
const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Expresión regular para validar que el nombre solo tenga letras y espacios
// (incluye tildes y ñ, comunes en nombres en español)
const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
 
// Muestra (o limpia) el mensaje de error de un campo específico
function mostrarError(idCampo, mensaje) {
  const input = document.getElementById(idCampo);
  // Buscamos si ya existe un span de error para no duplicarlo
  let spanError = input.parentElement.querySelector('.error-campo');
 
  if (mensaje) {
    if (!spanError) {
      spanError = document.createElement('span');
      spanError.className = 'error-campo';
      input.parentElement.appendChild(spanError);
    }
    spanError.textContent = mensaje;
    input.classList.add('input-invalido');
  } else if (spanError) {
    // Si no hay mensaje, quitamos el error existente
    spanError.remove();
    input.classList.remove('input-invalido');
  }
}

/*Función: validarFormulario()
Revisa cada campo obligatorio del formulario de reservas y muestra los errores correspondientes.
Retorna true si todo el forumlario es válido, false si no lo es. 
También habilita/deshabilita el botón de envío.*/
function validarFormulario() {
  let esValido = true;
 
  const nombre = document.getElementById('nombre').value.trim();
  const correo = document.getElementById('correo').value.trim();
  const fecha = document.getElementById('fecha').value;
  const personas = document.getElementById('personas').value;
 
  // --- Validar nombre completo ---
  if (nombre.length === 0) {
    mostrarError('nombre', 'El nombre completo es obligatorio.');
    esValido = false;
  } else if (nombre.length < 5) {
    mostrarError('nombre', 'El nombre debe tener al menos 5 caracteres.');
    esValido = false;
  } else if (!regexNombre.test(nombre)) {
    mostrarError('nombre', 'El nombre solo puede contener letras y espacios.');
    esValido = false;
  } else {
    mostrarError('nombre', null);
  }
 
  // --- Validar correo electrónico ---
  if (correo.length === 0) {
    mostrarError('correo', 'El correo electrónico es obligatorio.');
    esValido = false;
  } else if (!regexCorreo.test(correo)) {
    mostrarError('correo', 'Ingrese un correo electrónico válido.');
    esValido = false;
  } else {
    mostrarError('correo', null);
  }
 
  // --- Validar fecha (obligatoria y no puede ser pasada) ---
  if (fecha.length === 0) {
    mostrarError('fecha', 'La fecha de reserva es obligatoria.');
    esValido = false;
  } else {
    // Comparamos solo fechas (sin horas) para evitar problemas de huso horario
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaSeleccionada = new Date(fecha + 'T00:00:00');
 
    if (fechaSeleccionada < hoy) {
      mostrarError('fecha', 'La fecha no puede ser en el pasado.');
      esValido = false;
    } else {
      mostrarError('fecha', null);
    }
  }
 
  // --- Validar número de personas (entre 1 y 20) ---
  const numPersonas = Number(personas);
  if (personas.length === 0) {
    mostrarError('personas', 'El número de personas es obligatorio.');
    esValido = false;
  } else if (numPersonas < 1 || numPersonas > 20) {
    mostrarError('personas', 'Debe ser un número entre 1 y 20.');
    esValido = false;
  } else {
    mostrarError('personas', null);
  }
 
  // Habilitamos o deshabilitamos el botón de envío según el resultado
  btnEnviar.disabled = !esValido;
 
  return esValido;
}
 
// Validamos en tiempo real cada vez que el usuario escribe o cambia un campo
['nombre', 'correo', 'fecha', 'personas'].forEach((id) => {
  document.getElementById(id).addEventListener('input', validarFormulario);
});

/*Función: agregarReserva()
Toma los datos válidos del formulario, los guarda en el arreglo de reservas, 
crea la fila correspondiente en la tabla, resalta las reservas de 6 o más personas, 
limpia el formulario y actualiza el resumen.*/
function agregarReserva() {
  const nombre = document.getElementById('nombre').value.trim();
  const correo = document.getElementById('correo').value.trim();
  const fecha = document.getElementById('fecha').value;
  const hora = document.getElementById('hora').value;
  const personas = Number(document.getElementById('personas').value);
 
  // Guardamos la reserva en memoria
  const nuevaReserva = { nombre, correo, fecha, hora, personas };
  reservas.push(nuevaReserva);
 
  // Creamos la fila de la tabla con createElement
  const fila = document.createElement('tr');
  fila.className = 'fila-reserva';
 
  // Si la reserva es de 6 o más personas, se resalta visualmente
  if (personas >= 6) {
    fila.classList.add('grupo-grande');
  }
 
  const celdas = [nombre, correo, fecha, hora, personas];
  celdas.forEach((valor) => {
    const celda = document.createElement('td');
    celda.textContent = valor;
    fila.appendChild(celda);
  });
 
  cuerpoTablaReservas.appendChild(fila);
 
  // Limpiamos el formulario después de agregar la reserva
  document.getElementById('form-reserva').reset();
  btnEnviar.disabled = true;
 
  // Actualizamos el resumen con la nueva información
  actualizarResumen();
}

/*Función: actualizarResumen()
Recalcula y muestra: el total de reservas, el total de personas esperadas y cuál fue la reserva con mayor # de personas.*/
function actualizarResumen() {
  const totalReservas = reservas.length;
  const totalPersonas = reservas.reduce((suma, r) => suma + r.personas, 0);
 
  let reservaMayor = '—';
  if (totalReservas > 0) {
    const mayor = reservas.reduce((max, r) => (r.personas > max.personas ? r : max), reservas[0]);
    reservaMayor = `${mayor.nombre} (${mayor.personas} personas)`;
  }
 
  document.getElementById('total-reservas').textContent = totalReservas;
  document.getElementById('total-personas').textContent = totalPersonas;
  document.getElementById('reserva-mayor').textContent = reservaMayor;
}


document.addEventListener('DOMContentLoaded', function () {
  renderMenu();
  filtrarCategoria('Todos'); //Marcamos el botón de "Todos" como activo
  actualizarResumen(); // Mostramos el resumen inicial (en cero)
});

/*Envío del formulario
Este evento evita el envío por defecto, valida los datos y agrega la reserva si todo está correcto.*/
document.getElementById('form-reserva').addEventListener('submit', function (e) {
  e.preventDefault(); // Evitar recarga de página

  if (validarFormulario()){
    agregarReserva();
  }
});
