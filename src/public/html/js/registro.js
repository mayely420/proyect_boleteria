const API_URL = "http://localhost:3000/usua";

document.getElementById("registroForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const usuario = {
    nombres: document.getElementById("nombres").value,
    apellidos: document.getElementById("apellidos").value,
    tipo_documento: document.getElementById("tipo_documento").value,
    numero_documento: document.getElementById("numero_documento").value,
    correo: document.getElementById("correo").value,
    contrasena: document.getElementById("contrasena").value,
    telefono: document.getElementById("telefono").value,
  };

  try {
    const resp = await fetch(`${API_URL}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuario),
    });

    const data = await resp.json();
    const msg = document.getElementById("msg");

    if (resp.ok) {
      msg.textContent = "✅ Registro exitoso. Redirigiendo...";
      setTimeout(() => (window.location.href = "login.html"), 2000);
    } else {
      msg.textContent = `⚠️ ${data.message}`;
    }
  } catch (err) {
    console.error(err);
    document.getElementById("msg").textContent = "Error de conexión con el servidor.";
  }
});
