const params = new URLSearchParams(window.location.search);
const lugarId = params.get("id");
const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "/auth.html";
}

if (!lugarId || lugarId.length < 10) {
  alert("ID de lugar inválido o no proporcionado.");
  window.location.href = "/";
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await cargarDatosLugar();
  } catch (e) {
    mostrarModal("❌ No se pudo cargar el lugar. Verifica que el ID sea correcto.", false, () => {
      window.location.href = "/";
    });
  }

  const form = document.getElementById("formEditarLugar");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const datos = {
      titulo: document.getElementById("titulo").value.trim(),
      descripcion: document.getElementById("descripcion").value.trim(),
      ciudad: document.getElementById("ciudad").value.trim(),
      calle: document.getElementById("calle").value.trim(),
      numero: document.getElementById("numero").value.trim(),
      referencia: document.getElementById("referencia").value.trim(),
      capacidad: parseInt(document.getElementById("capacidad").value),
      tamano_m2: parseFloat(document.getElementById("tamano_m2").value),
      precio: parseFloat(document.getElementById("precio").value),
      url: document.getElementById("url")?.value.trim() || "",
    };

    mostrarModal("⏳ Actualizando...", true);

    try {
      const resp = await fetch(`/lugar/${lugarId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(datos),
      });

      if (resp.ok) {
        mostrarModal("✅ Lugar actualizado correctamente.", false, () => {
          window.location.href = "/misLugares.html";
        });
      } else {
        const error = await resp.text();
        mostrarModal("❌ Error al actualizar el lugar:\n" + error, false);
      }
    } catch (err) {
      mostrarModal("❌ Error inesperado al actualizar.", false);
    }
  });

  const btnEliminar = document.getElementById("btnEliminarLugar");
  if (btnEliminar) {
    btnEliminar.addEventListener("click", async () => {
      const confirmar = confirm("¿Estás seguro de que deseas eliminar este lugar?");
      if (!confirmar) return;

      mostrarModal("⏳ Eliminando...", true);

      try {
        const resp = await fetch(`/lugar/${lugarId}`, {
          method: "DELETE",
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (resp.ok) {
          mostrarModal("✅ Lugar eliminado correctamente.", false, () => {
            window.location.href = "/misLugares.html";
          });
        } else {
          const error = await resp.text();
          mostrarModal("❌ Error al eliminar el lugar:\n" + error, false);
        }
      } catch (err) {
        mostrarModal("❌ Error inesperado al eliminar.", false);
      }
    });
  }
});

async function cargarDatosLugar() {
  const res = await fetch(`/lugar/${lugarId}`);
  if (!res.ok) throw new Error("No se pudo obtener el lugar");

  const lugar = await res.json();
  document.getElementById("titulo").value = lugar.titulo || "";
  document.getElementById("descripcion").value = lugar.descripcion || "";
  document.getElementById("ciudad").value = lugar.ciudad || "";
  document.getElementById("calle").value = lugar.calle || "";
  document.getElementById("numero").value = lugar.numero || "";
  document.getElementById("referencia").value = lugar.referencia || "";
  document.getElementById("capacidad").value = lugar.capacidad || 0;
  document.getElementById("tamano_m2").value = lugar.tamano_m2 || 0;
  if (document.getElementById("precio")) {
    document.getElementById("precio").value = lugar.precio || 0;
  }
  if (document.getElementById("url")) {
    document.getElementById("url").value = lugar.url || "";
  }
}

function mostrarModal(mensaje, cargando = false, callback = null) {
  let modal = document.getElementById("modalProceso");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modalProceso";
    modal.className = "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50";
    modal.innerHTML = `
      <div class="bg-white rounded-xl p-6 text-center max-w-md space-y-4 shadow-xl">
        <p id="modalMensaje" class="text-lg font-semibold text-gray-800"></p>
        <div id="modalLoading" class="text-blue-600" style="display:none;">⏳ Por favor espera...</div>
        <button id="modalCerrar" class="hidden bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">Cerrar</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const mensajeEl = document.getElementById("modalMensaje");
  const cerrarBtn = document.getElementById("modalCerrar");
  const loadingEl = document.getElementById("modalLoading");

  mensajeEl.textContent = mensaje;
  loadingEl.style.display = cargando ? "block" : "none";
  cerrarBtn.style.display = cargando ? "none" : "inline-block";

  modal.style.display = "flex";

  cerrarBtn.onclick = () => {
    modal.style.display = "none";
    if (callback) callback();
  };
}
