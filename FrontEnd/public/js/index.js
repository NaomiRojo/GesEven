// public/js/index.js

// 1) Función para mostrar los lugares agrupando todas sus fotos
function mostrarDatosLugares(data) {
  const contenedor = document.getElementById('lista-lugares');
  contenedor.innerHTML = '';

  if (!Array.isArray(data) || data.length === 0) {
    contenedor.innerHTML = '<p class="col-span-full text-center text-gray-500">No hay lugares disponibles.</p>';
    return;
  }

  // Agrupar por id de lugar
  const lugaresMap = {};
  data.forEach(lugar => {
    if (!lugaresMap[lugar.id]) {
      lugaresMap[lugar.id] = {
        id: lugar.id,
        titulo: lugar.titulo,
        descripcion: lugar.descripcion,
        precio: lugar.precio,
        modalidad: lugar.modalidad,
        ciudad: lugar.ciudad,
        categoria: lugar.categoria,
        fotos: []
      };
    }
    // Añadir cada URL de foto al array
    if (lugar.url && lugar.url.trim() !== '') {
      lugaresMap[lugar.id].fotos.push(lugar.url);
    }
  });

  // Crear tarjeta por cada lugar
  Object.values(lugaresMap).forEach(lugar => {
    const card = document.createElement('a');
    card.href = `lugar.html?id=${encodeURIComponent(lugar.id)}`;
    card.className = 'tarjeta-lugar group block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition';

    // Carrusel horizontal de fotos
    const fotosHTML = lugar.fotos.length
      ? lugar.fotos.map(url =>
          `<img src="${url}" alt="${lugar.titulo}" class="flex-none w-full h-40 object-cover group-hover:scale-105 transition"/>`
        ).join('')
      : `<img src="https://via.placeholder.com/400x250?text=Sin+imagen" class="w-full h-40 object-cover"/>`;

    const carrusel = `
      <div class="flex space-x-1 overflow-x-auto">
        ${fotosHTML}
      </div>
    `;

    card.innerHTML = `
      ${carrusel}
      <div class="p-4">
        <h4 class="text-lg font-semibold mb-2">${lugar.titulo}</h4>
        <p class="text-gray-600 mb-1">${lugar.descripcion}</p>
        <p class="text-gray-800 font-semibold">
          ${parseFloat(lugar.precio).toFixed(2)} Bs / ${lugar.modalidad.replace('_', ' ')}
        </p>
      </div>
    `;

    // Dataset para filtros
    card.dataset.ciudad     = lugar.ciudad || '';
    card.dataset.categoria  = lugar.categoria || '';
    card.dataset.precio     = lugar.precio != null ? lugar.precio : '0';

    contenedor.appendChild(card);
  });
}

// 2) Función para cargar los lugares desde el backend
function cargarLugares() {
  fetch('/lugar/obtenerLugares')
    .then(res => {
      if (!res.ok) throw new Error(`Error ${res.status}`);
      return res.json();
    })
    .then(response => {
      // Si tu endpoint devuelve { data: [...] }
      const lugares = Array.isArray(response.data) ? response.data : response;
      mostrarDatosLugares(lugares);
    })
    .catch(err => {
      console.error('Error al cargar lugares:', err);
      const contenedor = document.getElementById('lista-lugares');
      contenedor.innerHTML = '<p class="col-span-full text-center text-red-500">No se pudieron cargar los lugares.</p>';
    });
}

// 3) Función para configurar los filtros de ciudad, categoría y precio
function configurarFiltros() {
  const ciudadInput       = document.getElementById("filtroCiudad");
  const categoriaSelect   = document.getElementById("filtroCategoria");
  const precioMinInput    = document.getElementById("filtroPrecioMin");
  const precioMaxInput    = document.getElementById("filtroPrecioMax");

  const aplicarFiltros = () => {
    const ciudad     = ciudadInput.value.trim().toLowerCase();
    const categoria  = categoriaSelect.value.trim().toLowerCase();
    const precioMin  = isNaN(parseFloat(precioMinInput.value)) ? 0 : parseFloat(precioMinInput.value);
    const precioMax  = isNaN(parseFloat(precioMaxInput.value)) ? Infinity : parseFloat(precioMaxInput.value);

    const tarjetas = document.querySelectorAll("#lista-lugares .tarjeta-lugar");
    tarjetas.forEach(card => {
      const ciudadLugar     = (card.dataset.ciudad || '').toLowerCase();
      const categoriaLugar  = (card.dataset.categoria || '').toLowerCase();
      const precioLugar     = parseFloat(card.dataset.precio);

      const coincideCiudad      = ciudad === "" || ciudadLugar.includes(ciudad);
      const coincideCategoria   = categoria === "" || categoriaLugar === categoria;
      const coincidePrecioMin   = precioLugar >= precioMin;
      const coincidePrecioMax   = precioLugar <= precioMax;

      if (coincideCiudad && coincideCategoria && coincidePrecioMin && coincidePrecioMax) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  };

  ciudadInput.addEventListener("input", aplicarFiltros);
  categoriaSelect.addEventListener("change", aplicarFiltros);
  precioMinInput.addEventListener("input", aplicarFiltros);
  precioMaxInput.addEventListener("input", aplicarFiltros);
}

// 4) Inicialización al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  cargarLugares();
  configurarFiltros();
});
