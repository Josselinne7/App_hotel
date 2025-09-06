document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formReserva");
  const resumenDiv = document.getElementById("resumen");
  const historialDiv = document.getElementById("historial");

  if (!form) return; // Si la página no es de reserva, salir.

  function mostrarHistorial() {
    const sede = document.body.getAttribute("data-sede") || "general";
    let reservas = JSON.parse(localStorage.getItem("reservas_" + sede)) || [];
    if (!historialDiv) return;

    if (reservas.length === 0) {
      historialDiv.innerHTML = "<p>😕 No hay reservas registradas aún.</p>";
    } else {
      historialDiv.innerHTML = reservas.map(r => `
        <div>
          <b>${r.nombre}</b> — ${r.habitacion} (${r.entrada} → ${r.salida})
          — <b>$${r.total}</b> — <small>${r.email}</small>
        </div>
      `).join("");
    }
  }

  mostrarHistorial();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const habitacionSelect = document.getElementById("habitacion");
    const precio = parseInt(habitacionSelect.value, 10);
    const habitacion = habitacionSelect.options[habitacionSelect.selectedIndex].text;
    const entrada = new Date(document.getElementById("entrada").value);
    const salida = new Date(document.getElementById("salida").value);

    if (!nombre || !email || isNaN(entrada) || isNaN(salida)) {
      alert("⚠️ Completa todos los campos.");
      return;
    }
    if (salida <= entrada) {
      alert("⚠️ La fecha de salida debe ser posterior a la fecha de entrada.");
      return;
    }

    const noches = Math.ceil((salida - entrada) / (1000 * 60 * 60 * 24));
    const total = noches * precio;

    resumenDiv.innerHTML = `
      ✅ <b>¡Reserva realizada!</b><br>
      👤 <b>${nombre}</b><br>
      🛏️ Habitación: <b>${habitacion}</b><br>
      📆 Entrada: <b>${entrada.toLocaleDateString()}</b><br>
      📆 Salida: <b>${salida.toLocaleDateString()}</b><br>
      🌙 Noches: <b>${noches}</b><br>
      💵 Total: <b>$${total}</b><br>
      ✉️ Confirmación enviada a: <b>${email}</b>
    `;

    const sede = document.body.getAttribute("data-sede") || "general";
    let reservas = JSON.parse(localStorage.getItem("reservas_" + sede)) || [];
    reservas.push({
      nombre, email, habitacion,
      entrada: entrada.toLocaleDateString(),
      salida: salida.toLocaleDateString(),
      total
    });
    localStorage.setItem("reservas_" + sede, JSON.stringify(reservas));

    mostrarHistorial();
    form.reset();
  });
});
