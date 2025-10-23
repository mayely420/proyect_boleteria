const API_URL = "http://localhost:3000/boleteria/crear";

document.getElementById("boleteriaForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Debe iniciar sesión como administrador.");
    return;
  }

  const boleteria = {
    evento: document.getElementById("evento").value,
    localidad: document.getElementById("localidad").value,
    boletas_disponibles: document.getElementById("boletas_disponibles").value,
    valor: document.getElementById("valor").value,
  };

  try {
    const resp = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(boleteria),
    });

    const data = await resp.json();
    alert(data.message);
  } catch (err) {
    console.error(err);
    alert("Error al registrar boletería");
  }
});
