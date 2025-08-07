document.addEventListener("DOMContentLoaded", async function () {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const token = localStorage.getItem("token");
  if (!usuario || !token) {
    Swal.fire({
      icon: "warning",
      title: "Debes iniciar sesión",
      text: "Para acceder a esta función, inicia sesión primero.",
    }).then(() => (window.location.href = "/auth.html"));
    return;
  }

  const navUserDiv = document.getElementById("nav-user");
  navUserDiv.innerHTML = `
    <button id="perfilBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
      👤 ${usuario.nombre}
    </button>
    <button id="btnCerrarSesion" class="ml-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition">
      Cerrar Sesión
    </button>`;
  document.getElementById("btnCerrarSesion").onclick = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const params = new URLSearchParams(window.location.search);
  const lugarId = params.get("id");
  const usuarioId = usuario.id;
  const calendarEl = document.getElementById("calendar");
  const fechaInicioInput = document.getElementById("fechaInicio");
  const fechaFinInput = document.getElementById("fechaFin");
  const cantidadInput = document.getElementById("cantidad");
  const mensajeEl = document.getElementById("mensaje");
  const tipoEventoSelect = document.getElementById("tipoEvento");
  const capacidadValorEl = document.getElementById("capacidadValor");
  const capacidadMaximaEl = document.getElementById("capacidadMaxima");

  let modalidad = "por_dia";
  let precio = 0;
  let capacidadLugar = 0;

  async function cargarTiposEvento() {
    try {
      const res = await fetch("/api/tipos-evento", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const tipos = await res.json();
      tipoEventoSelect.innerHTML = '<option value="">Selecciona un tipo</option>';
      tipos.forEach((tipo) => {
        const option = document.createElement("option");
        option.value = tipo.id;
        option.textContent = tipo.nombre;
        tipoEventoSelect.appendChild(option);
      });
    } catch (error) {
      tipoEventoSelect.innerHTML = '<option value="">Error al cargar</option>';
    }
  }

  async function cargarDatosLugar() {
    try {
      const res = await fetch(`/lugar/${lugarId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const lugar = await res.json();
      modalidad = lugar.modalidad;
      precio = parseFloat(lugar.precio);
      capacidadLugar = lugar.capacidad;
      capacidadValorEl.textContent = capacidadLugar;
      capacidadMaximaEl.classList.remove("hidden");
    } catch (error) {
      mensajeEl.textContent = "Error al cargar datos del lugar.";
    }
  }

  async function cargarReservas() {
    try {
      const res = await fetch(`/api/reservas/lugar/${lugarId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const reservas = await res.json();
      return reservas.map((r) => ({
        title: "Reservado",
        start: r.fecha_inicio,
        end: r.fecha_fin,
        color: "#ef4444",
        allDay: modalidad === "por_dia",
      }));
    } catch (error) {
      return [];
    }
  }

  async function iniciarCalendario() {
    const eventos = await cargarReservas();
    const calendar = new FullCalendar.Calendar(calendarEl, {
      initialView: modalidad === "por_dia" ? "dayGridMonth" : "timeGridWeek",
      selectable: true,
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: modalidad === "por_dia" ? "dayGridMonth,timeGridWeek" : "timeGridWeek,dayGridMonth",
      },
      events: eventos,
      selectOverlap: false,
      select(info) {
        fechaInicioInput.value = info.startStr;
        fechaFinInput.value = info.endStr;
        mensajeEl.style.color = "green";
        mensajeEl.textContent = `Seleccionado: ${info.startStr} a ${info.endStr}`;
      },
      eventClick() {
        Swal.fire({
          icon: "info",
          title: "Reservado",
          text: "Este periodo ya está reservado.",
        });
      },
    });
    calendar.render();
  }

  document.getElementById("formReserva").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!fechaInicioInput.value || !fechaFinInput.value) {
      Swal.fire({ icon: "warning", text: "Selecciona una fecha válida." });
      return;
    }

    const cantidad = parseInt(cantidadInput.value);
    if (cantidad > capacidadLugar) {
      Swal.fire({
        icon: "error",
        text: `La cantidad de personas excede la capacidad máxima del lugar (${capacidadLugar}).`,
      });
      return;
    }

    const inicio = new Date(fechaInicioInput.value);
    const fin = new Date(fechaFinInput.value);
    let total = 0;
    if (modalidad === "por_dia") {
      const dias = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24));
      total = precio * dias;
    } else {
      const horas = (fin - inicio) / (1000 * 60 * 60);
      total = precio * horas;
    }

    const data = {
      usuario_id: usuarioId,
      lugar_id: lugarId,
      tipo_evento_id: tipoEventoSelect.value,
      fecha_inicio: fechaInicioInput.value,
      fecha_fin: fechaFinInput.value,
      cantidad,
      total: parseFloat(total.toFixed(2)),
    };

    try {
      const res = await fetch("/api/reservas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "¡Reserva confirmada!",
          text: "Serás redirigido al pago.",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          window.location.href = `pago.html?reservaId=${result.reservaId}&total=${data.total}`;
        });
      } else {
        Swal.fire({ icon: "error", text: result.message || "Error al crear la reserva." });
      }
    } catch (error) {
      Swal.fire({ icon: "error", text: "Error de conexión con el servidor." });
    }
  });

  await cargarTiposEvento();
  await cargarDatosLugar();
  await iniciarCalendario();
});
