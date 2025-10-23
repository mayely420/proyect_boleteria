const API_URL = "http://localhost:3000/eventos";

async function mostrarDetalle() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  try {
    const resp = await fetch(`${API_URL}/detalle/${id}`);
    const data = await resp.json();

    const contenedor = document.getElementById("detalle");
    contenedor.innerHTML = `
      <h2>${data.nombre}</h2>
      <p>${data.descripcion}</p>
      <p><b>Fecha:</b> ${data.fecha_inicio} - ${data.fecha_fin}</p>
      <p><b>Lugar:</b> ${data.lugar}, ${data.departamento}</p>
      <h3>Localidades disponibles</h3>
      <ul>
        ${JSON.parse(data.localidades)
          .map(
            (l) =>
              `<li>${l.localidad}: ${l.boletas_disponibles} boletas - $${l.valor}</li>`
          )
          .join("")}
      </ul>
      <button onclick="location.href='eventos.html'">Volver</button>
    `;
  } catch (err) {
    console.error("Error al obtener detalle:", err);
  }
}

mostrarDetalle();
