// ===== Default App State (Saved in localStorage) =====
const DEFAULT_STATE = {
  profile: {
    name: "Admin Profile",
    date: "01.01.2026",
    phone: "+1234567997"
  },
  nearestVisit: {
    doctor: "Dr. Charollette Baker",
    specialty: "Pediatrician",
    rating: "4.78 out of 5",
    date: "Monday, Dec 23",
    time: "12:00-13:00",
    cancelled: false
  },
  appointments: [
    { id: 1, day: 15, title: "General Practitioner", doctor: "Dr Wael", time: "10:00 - 11:00", color: "bg-rose-50/90", img: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=120&q=80" },
    { id: 2, day: 15, title: "Pediatric Checkup", doctor: "Dr. Donia", time: "12:00 - 13:00", color: "bg-blue-50/90", img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80" },
    { id: 3, day: 16, title: "Dental Consultation", doctor: "Dr. Karim", time: "14:00 - 15:00", color: "bg-emerald-50/90", img: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=120&q=80" }
  ],
  doctorProfile: {
    following: false,
    followersCount: 3500,
    reviews: [
      { name: "Anonymous feedback", avatar: null, text: "Very competent doctor at SmartCare. The booking was easy and child is in safe hands." },
      { name: "Tasabeh Wael", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&q=80", text: "Great care and smooth follow-up Smart Care. Very clear explanation." }
    ]
  },
  hospital: {
    icuBeds: 12,
    erBeds: 7,
    bloodBank: { "A+": 18, "A-": 5, "B+": 14, "O+": 22, "O-": 4, "AB+": 9 },
    alerts: { lowBedThreshold: 5, lowBloodThreshold: 6, smsAlerts: true, emailAlerts: true }
  }
};

function getState() {
  const saved = localStorage.getItem("smartcare_state_v1");
  if (!saved) {
    localStorage.setItem("smartcare_state_v1", JSON.stringify(DEFAULT_STATE));
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
  return JSON.parse(saved);
}

function saveState(state) {
  localStorage.setItem("smartcare_state_v1", JSON.stringify(state));
}

// ===== Toast Notification =====
function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "fixed bottom-6 right-6 z-[100] flex flex-col gap-2";
    document.body.appendChild(container);
  }
  const colors = type === "error" ? "bg-red-600" : type === "info" ? "bg-slate-800" : "bg-blue-600";
  const toast = document.createElement("div");
  toast.className = `${colors} text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium flex items-center gap-2.5 modal-animate`;
  toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-xmark' : 'fa-circle-check'}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// ===== Reusable Modal System =====
function openModal(title, bodyHTML) {
  closeModal();
  const overlay = document.createElement("div");
  overlay.id = "global-modal";
  overlay.className = "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] flex items-center justify-center p-4";
  overlay.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl modal-animate max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <h3 class="font-bold text-slate-900 text-lg">${title}</h3>
        <button onclick="closeModal()" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div>${bodyHTML}</div>
    </div>
  `;
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });
  document.body.appendChild(overlay);
}

function closeModal() {
  const existing = document.getElementById("global-modal");
  if (existing) existing.remove();
}

// ===== Mobile Menu Toggle =====
function toggleMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  if (menu) menu.classList.toggle("hidden");
}

// ===== Global Quick Book Modal =====
function openQuickBookModal(defaultDoctor = "Dr. Donia") {
  openModal("Book New Appointment", `
    <form onsubmit="handleQuickBook(event)" class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1.5">Doctor</label>
        <select id="qb-doctor" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
          <option value="Dr. Donia" ${defaultDoctor === 'Dr. Donia' ? 'selected' : ''}>Dr. Donia (Pediatrician)</option>
          <option value="Dr. Charollette Baker" ${defaultDoctor === 'Dr. Charollette Baker' ? 'selected' : ''}>Dr. Charollette Baker (Pediatrician)</option>
          <option value="Dr Wael" ${defaultDoctor === 'Dr Wael' ? 'selected' : ''}>Dr Wael (General Practitioner)</option>
          <option value="Dr. Karim" ${defaultDoctor === 'Dr. Karim' ? 'selected' : ''}>Dr. Karim (Dentist)</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1.5">Visit Reason / Title</label>
        <input id="qb-title" required type="text" placeholder="e.g. Routine Checkup" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Day (Apr 12 - 18)</label>
          <select id="qb-day" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
            <option value="12">12 Mo</option>
            <option value="13">13 Tu</option>
            <option value="14">14 Wed</option>
            <option value="15" selected>15 Th (Today)</option>
            <option value="16">16 Fr</option>
            <option value="17">17 Sa</option>
            <option value="18">18 Su</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Time Slot</label>
          <select id="qb-time" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
            <option>09:00 - 10:00</option>
            <option>10:00 - 11:00</option>
            <option>12:00 - 13:00</option>
            <option>15:00 - 16:00</option>
            <option>17:00 - 18:00</option>
          </select>
        </div>
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition">
        Confirm Booking
      </button>
    </form>
  `);
}

function handleQuickBook(e) {
  e.preventDefault();
  const state = getState();
  const doctor = document.getElementById("qb-doctor").value;
  const title = document.getElementById("qb-title").value.trim();
  const day = parseInt(document.getElementById("qb-day").value);
  const time = document.getElementById("qb-time").value;

  state.appointments.push({
    id: Date.now(),
    day,
    title,
    doctor,
    time,
    color: "bg-blue-50/90",
    img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80"
  });
  saveState(state);
  closeModal();
  showToast(`Appointment booked with ${doctor} on Day${day}!`);
  if (typeof renderAppointments === "function") renderAppointments(day);
}
