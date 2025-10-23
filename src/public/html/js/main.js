const API_URL = "http://localhost:3000";

function mostrarRegistro() {
  document.getElementById("registro").style.display = "block";
}

async function login() {
  const correo = document.getElementById("correo").value;
  const contrasena = document.getElementById("contrasena").value;

  const res = await fetch(`${API_URL}/usua/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, contrasena }),
  });

  const data = await res.json();
  if (res.ok) {
    localStorage.setItem("token", data.token);
    alert("Inicio de sesión exitoso ✅");
    window.location.href = "eventos.html";
  } else {
    alert("❌ " + data.message);
  }
}

async function registrar() {
  const nombres = document.getElementById("nombres").value;
  const apellidos = document.getElementById("apellidos").value;
  const telefono = document.getElementById("telefono").value;
  const correo = document.getElementById("correoReg").value;
  const contrasena = document.getElementById("contraReg").value;

  const res = await fetch(`${API_URL}/usua/registrar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombres, apellidos, telefono, correo, contrasena }),
  });

  const data = await res.json();
  if (res.ok) {
    alert("Usuario registrado correctamente 🎉");
    document.getElementById("registro").style.display = "none";
  } else {
    alert("❌ " + data.message);
  }
}

async function listarEventos() {
  const contenedor = document.getElementById("listaEventos");
  const res = await fetch(`${API_URL}/eventos/disponibles`);
  const data = await res.json();

  contenedor.innerHTML = data.data
    .map(
      e => `
      <div>
        <h3>${e.nombre}</h3>
        <p>${e.descripcion}</p>
        <button onclick="window.location='detalle_evento.html?id=${e.codigo}'">Ver Detalle</button>
      </div>
      <hr>`
    )
    .join("");
}

async function obtenerDetalleEvento(id) {
  const contenedor = document.getElementById("detalleEvento");
  const res = await fetch(`${API_URL}/eventos/buscar/${id}`);
  const data = await res.json();

  const evento = data.data[0];
  contenedor.innerHTML = `
    <h2>${evento.nombre}</h2>
    <p>${evento.descripcion}</p>
    <h4>Artistas:</h4>
    <ul>${evento.artistas.map(a => `<li>${a.nombres} (${a.genero_musica})</li>`).join("")}</ul>
    <h4>Boletas:</h4>
    <ul>${evento.boletas_por_localidad.map(b => `<li>${b.localidad} - $${b.valor}</li>`).join("")}</ul>
  `;
}

async function cargarEventosYLocalidades() {
  const eventoSel = document.getElementById("evento");
  const locSel = document.getElementById("localidad");

  const eventos = await fetch(`${API_URL}/eventos/disponibles`);
  const dataEventos = await eventos.json();
  eventoSel.innerHTML = dataEventos.data.map(e => `<option value="${e.codigo}">${e.nombre}</option>`).join("");

  const loc = await fetch(`${API_URL}/localidad`);
  const dataLoc = await loc.json();
  locSel.innerHTML = dataLoc.map(l => `<option value="${l.codigo_localidad}">${l.nombre}</option>`).join("");
}

async function crearBoleta() {
  const token = localStorage.getItem("token");
  if (!token) return alert("Debes iniciar sesión");

  const evento = document.getElementById("evento").value;
  const localidad = document.getElementById("localidad").value;
  const boletas_disponibles = document.getElementById("boletas_disponibles").value;
  const valor = document.getElementById("valor").value;

  const res = await fetch(`${API_URL}/boleteria`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ evento, localidad, boletas_disponibles, valor }),
  });

  const data = await res.json();
  alert(data.message);
}
