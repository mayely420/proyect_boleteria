const API_URL = "http://localhost:3000/usua";

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const correo = document.getElementById("correo").value;
  const contrasena = document.getElementById("contrasena").value;

  try {
    const resp = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contrasena }),
    });

    const data = await resp.json();
    const msg = document.getElementById("msg");

    if (resp.ok) {
      localStorage.setItem("token", data.token);
      msg.textContent = "✅ Inicio de sesión exitoso. Redirigiendo...";
      setTimeout(() => (window.location.href = "eventos.html"), 2000);
    } else {
      msg.textContent = `⚠️ ${data.message}`;
    }
  } catch (err) {
    console.error(err);
    document.getElementById("msg").textContent = "Error de conexión.";
  }
});
