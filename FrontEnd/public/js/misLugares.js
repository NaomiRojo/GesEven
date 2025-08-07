document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const container = document.getElementById("lugaresContainer");

  if (!token || !usuario) {
    Swal.fire({
      icon: 'warning',
      title: 'Acceso denegado',
      text: 'Debes iniciar sesión para ver tus lugares.',
      confirmButtonText: 'Ir al login'
    }).then(() => window.location.href = "/auth.html");
    return;
  }

  try {
    const resp = await fetch("/lugar/mios", {
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    if (!resp.ok) throw new Error("Error al obtener los lugares");

    const lugares = await resp.json();
    container.innerHTML = "";

    if (!Array.isArray(lugares) || lugares.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center text-gray-500 text-lg">
          No tienes lugares publicados.
        </div>`;
      return;
    }

    lugares.forEach((lugar) => {
      const card = document.createElement("div");
      card.className = "bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden border border-gray-200";

      card.innerHTML = `
        <img src="${lugar.url || '/img/default.jpg'}" alt="${lugar.titulo}" class="w-full h-48 object-cover">
        <div class="p-5">
          <h2 class="text-xl font-bold text-gray-800 mb-1 truncate" title="${lugar.titulo}">${lugar.titulo}</h2>
          <p class="text-sm text-blue-700 font-medium mb-1">${lugar.ciudad}</p>
          <p class="text-sm text-gray-600 mb-4">${lugar.descripcion?.substring(0, 100) || ''}...</p>
          <div class="flex justify-between gap-2 mt-4">
            <a href="editarLugar.html?id=${lugar.id}" class="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white text-sm py-2 rounded text-center transition">
              ✏️ Editar
            </a>
            <button onclick="eliminarLugar('${lugar.id}')" class="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm py-2 rounded transition">
              🗑 Eliminar
            </button>
          </div>
        </div>
      `;

      container.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar lugares:", error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Hubo un problema al cargar tus lugares. Intenta más tarde.'
    });
  }
});

async function eliminarLugar(id) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: "Este lugar será eliminado permanentemente.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");
        const resp = await fetch(`/lugar/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: 'Bearer ' + token
          }
        });

        if (!resp.ok) throw new Error("Error al eliminar");

        Swal.fire('✅ Eliminado', 'El lugar fue eliminado exitosamente.', 'success')
          .then(() => location.reload());

      } catch (error) {
        Swal.fire('❌ Error', 'No se pudo eliminar el lugar.', 'error');
      }
    }
  });
}
