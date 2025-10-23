const API_URL = "http://localhost:3000/eventos";

async function listarEventos() {
  try {
    const resp = await fetch(`${API_URL}/disponibles`);
    const data = await resp.json();

    const contenedor = document.getElementById("listaEventos");
    contenedor.innerHTML = "";

    data.forEach((ev) => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.innerHTML = `
        <h3>${ev.nombre}</h3>
        <p>${ev.descripcion}</p>
        <p><strong>Fecha:</strong> ${ev.fecha_inicio} - ${ev.fecha_fin}</p>
        <p><strong>Lugar:</strong> ${ev.lugar}, ${ev.departamento}</p>
        <button onclick="verDetalle(${ev.codigo})">Ver detalles</button>
      `;
      contenedor.appendChild(card);
    });
  } catch (err) {
    console.error("Error al listar eventos:", err);
  }
}

function verDetalle(id) {
  window.location.href = `detalle.html?id=${id}`;
}

listarEventos();
