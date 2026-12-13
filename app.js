// ===== 3. Odoo API Helpers =====
async function bookInOdoo(title, doctor, day, timeSlot, paymentStatus = "Pay at Clinic", transactionId = "") {
  try {
    const [startHour, endHour] = timeSlot.split(" - ");
    const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
    const res = await fetch(`${API_BASE}/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        doctor,
        start: `${dateStr} ${startHour}:00`,
        stop: `${dateStr} ${endHour}:00`,
        payment_status: paymentStatus,
        transaction_id: transactionId
      })
    });
    return await res.json();
  } catch (err) {
    console.warn("Odoo sync skipped:", err);
    return null;
  }
}

async function registerInOdoo(name, email, phone, role) {
  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, role })
    });
    return await res.json();
  } catch (err) {
    console.warn("Odoo sync skipped:", err);
    return null;
  }
}
