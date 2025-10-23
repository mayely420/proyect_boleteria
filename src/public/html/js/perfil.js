const API_URL = "http://localhost:3000/usua/perfil";

async function cargarPerfil() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Debes iniciar sesión primero.");
    location.href = "login.html";
    return;
  }

  try {
    const resp = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await resp.json();

    if (resp.ok) {
      document.getElementById("perfil").innerHTML = `
        <p><b>Nombre:</b> ${data.nombres} ${data.apellidos}</p>
        <p><b>Correo:</b> ${data.correo}</p>
        <p><b>Teléfono:</b> ${data.telefono}</p>
        <p><b>Rol:</b> ${data.rol}</p>
      `;
    } else {
      alert(data.message);
      location.href = "login.html";
    }
  } catch (err) {
    console.error(err);
    alert("Error al obtener el perfil");
  }
}

function logout() {
  localStorage.removeItem("token");
  location.href = "index.html";
}

window.onload = cargarPerfil;
