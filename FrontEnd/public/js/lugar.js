$(document).ready(function() {

  const params = new URLSearchParams(window.location.search);
  const idLugar = params.get('id');
  if (!idLugar) {
    console.error('No se proporcionó id de lugar en la URL');
    return;
  }

  function cargarDetalle() {
    $.ajax({
      url: `/lugar/obtenerLugar/${idLugar}`,
      type: 'GET',
      dataType: 'json',
      success(response) {
        if (response.Success) {
          const lugar = response.Data;
          $('#tituloLugarHeader').text(lugar.titulo);
          $('#textoDescripcion').text(lugar.descripcion);
         
          $('#propietarioNombre').text(lugar.propietario.nombre);
          $('#propietarioTelefono').text(lugar.propietario.telefono);
          $('#ciudadLugar').text(lugar.ciudad);
          $('#direccionLugar').text(lugar.direccion);
          $('#capacidadLugar').text(lugar.capacidad);
          $('#tamanoLugar').text(lugar.tamano);

          if (Array.isArray(lugar.imagenes) && lugar.imagenes.length) {
            const basePath = '/uploads/'; 
            $('#imagenPrincipal').attr('src', basePath + lugar.imagenes[0]);
             lugar.imagenes.forEach((img, i) => {
              const thumb = $(`<img class="w-20 h-20 object-cover rounded cursor-pointer" src="${basePath + img}" />`);
             thumb.on('click', () => $('#imagenPrincipal').attr('src', basePath + img));
              $('#galeriaImagenes').append(thumb);
             });
          } else {
            $('#imagenPrincipal').attr('alt', 'No hay imágenes disponibles');
          }

          if (lugar.lat && lugar.lng) {
            const map = L.map('map').setView([lugar.lat, lugar.lng], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);
            L.marker([lugar.lat, lugar.lng]).addTo(map);
          }

          cargarResenas();
        } else {
          toastr.error(response.Mensaje || 'Error al obtener detalle');
        }
      },
      error(err) {
        console.error(err);
        toastr.error('Error en la petición de detalle');
      }
    });
  }

  function cargarResenas() {
    $.ajax({
      url: `/resena/obtenerResenas/${idLugar}`,
      type: 'GET',
      dataType: 'json',
      success(response) {
        if (response.Success) {
          const reseñas = response.Data;
          $('#listaReseñas').empty();

          if (reseñas.length) {
            let suma = 0;
            reseñas.forEach(r => {
              suma += r.puntuacion;
              const estrellas = '★'.repeat(r.puntuacion) + '☆'.repeat(5 - r.puntuacion);
              const item = $(
                `<div class="p-4 bg-white rounded-lg shadow">
                   <div class="flex items-center justify-between">
                     <span class="font-semibold">${r.usuario}</span>
                     <span>${estrellas}</span>
                   </div>
                   <p class="mt-2 text-gray-700">${r.comentario}</p>
                 </div>`
              );
              $('#listaReseñas').append(item);
            });
            const promedio = (suma / reseñas.length).toFixed(1);
            $('#valorPromedio').text(promedio);
            $('#estrellasPromedio').text('★'.repeat(Math.round(promedio)));
          } else {
            $('#valorPromedio').text('-');
            $('#estrellasPromedio').text('');
            $('#listaReseñas').append('<p>No hay reseñas aún.</p>');
          }
        } else {
          toastr.error(response.Mensaje || 'Error al obtener reseñas');
        }
      },
      error(err) {
        console.error(err);
      }
    });
  }

  $('#formResena').on('submit', function(e) {
    e.preventDefault();
    const puntuacion = $('#puntuacion').val();
    const comentario = $('#comentario').val();
    $.ajax({
      url: '/resena/crear',
      type: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        lugar_id: idLugar,
        puntuacion: parseInt(puntuacion, 10),
        comentario: comentario
      }),
      success(response) {
        if (response.Success) {
          toastr.success('Reseña enviada');
          $('#puntuacion').val('');
          $('#comentario').val('');
          cargarResenas();
        } else {
          toastr.error(response.Mensaje);
        }
      },
      error(err) {
        console.error(err);
        toastr.error('Error al enviar reseña');
      }
    });
  });

  $('#btnReservar').on('click', function() {
    window.location.href = `/reserva/nuevo?id=${idLugar}`;
  });

  cargarDetalle();
});
