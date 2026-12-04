// ===== 0. Odoo Proxy API URL (Vercel) =====
const API_BASE = "/api";

// ===== 1. Translations (EN / AR) =====
const TRANSLATIONS = {
  en: {
    brand: "SmartCare",
    navHome: "Home",
    navSearch: "Search & AI",
    navAppointments: "Appointments",
    navPortal: "Hospital Portal",
    bookVisit: "+ Book Visit",
    loginBtn: "Sign In",
    logoutBtn: "Logout",
    footerDesc: "Smart medical care platform connecting patients, doctors, and real-time hospital AI insights.",
    footerLinks: "Quick Links",
    footerContact: "Contact",
    footerRights: "© 2026 SmartCare Medical. All rights reserved.",
    authTitle: "Welcome to SmartCare",
    authSub: "Sign in or create your account as a Patient or Doctor",
    tabLogin: "Sign In",
    tabRegister: "Create Account",
    rolePatient: "Patient",
    roleDoctor: "Doctor",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    password: "Password",
    dob: "Date of Birth",
    specialty: "Medical Specialty",
    license: "Medical License No.",
    btnLogin: "Sign In",
    btnRegister: "Create Account"
  },
  ar: {
    brand: "سمارت كير",
    navHome: "الرئيسية",
    navSearch: "البحث والذكاء الاصطناعي",
    navAppointments: "المواعيد",
    navPortal: "بوابة المستشفى",
    bookVisit: "+ احجز موعد",
    loginBtn: "تسجيل الدخول",
    logoutBtn: "خروج",
    footerDesc: "منصة رعاية طبية ذكية تربط المرضى والأطباء وتوفر متابعة فورية لحالة المستشفيات بالذكاء الاصطناعي.",
    footerLinks: "روابط سريعة",
    footerContact: "تواصل معنا",
    footerRights: "© 2026 سمارت كير الطبية. جميع الحقوق محفوظة.",
    authTitle: "مرحباً بك في سمارت كير",
    authSub: "سجّل دخولك أو أنشئ حساباً جديداً كمريض أو كطبيب",
    tabLogin: "تسجيل الدخول",
    tabRegister: "إنشاء حساب",
    rolePatient: "مريض",
    roleDoctor: "طبيب",
    fullName: "الاسم بالكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    password: "كلمة المرور",
    dob: "تاريخ الميلاد",
    specialty: "التخصص الطبي",
    license: "رقم ترخيص مزاولة المهنة",
    btnLogin: "دخول",
    btnRegister: "إنشاء الحساب"
  }
};

function getLang() {
  return localStorage.getItem("smartcare_lang") || "en";
}

function t(key) {
  const lang = getLang();
  return TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;
}

function toggleLanguage() {
  const next = getLang() === "en" ? "ar" : "en";
  localStorage.setItem("smartcare_lang", next);
  applyLanguage();
  renderSharedLayout();
  showToast(next === "ar" ? "تم التبديل إلى اللغة العربية" : "Switched to English", "info");
}

function applyLanguage() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (TRANSLATIONS[lang][key]) el.textContent = TRANSLATIONS[lang][key];
  });
}

// ===== 2. Default App State =====
const DEFAULT_STATE = {
  currentUser: null,
  profile: { name: "Admin Profile", date: "01.01.2026", phone: "+1234567997" },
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

function logoutUser() {
  const state = getState();
  state.currentUser = null;
  saveState(state);
  renderSharedLayout();
  showToast(getLang() === "ar" ? "تم تسجيل الخروج" : "Logged out successfully", "info");
}

// ===== 3. Odoo API Helpers =====
async function bookInOdoo(title, doctor, day, timeSlot) {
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
        stop: `${dateStr} ${endHour}:00`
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

// ===== 4. Shared Fixed Header & Footer =====
function renderSharedLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const lang = getLang();
  const user = getState().currentUser;

  const navClass = (target) =>
    page === target ? "text-blue-600 font-semibold" : "text-slate-500 hover:text-blue-600 transition";

  const authSection = user
    ? `<div class="flex items-center gap-2">
         <a href="profile.html" class="hidden sm:flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-800 transition">
           <i class="fa-solid ${user.role === 'doctor' ? 'fa-user-doctor text-blue-600' : 'fa-user text-emerald-600'}"></i>
           <span>${user.name.split(' ')[0]}</span>
         </a>
         <button onclick="logoutUser()" class="text-xs font-medium text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition">${t('logoutBtn')}</button>
       </div>`
    : `<a href="auth.html" class="border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs sm:text-sm font-medium px-4 py-2 rounded-xl transition">${t('loginBtn')}</a>`;

  const headerHTML = `
    <header class="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div class="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
        <a href="index.html" class="flex items-center gap-2.5 shrink-0">
          <div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-sm">
            <i class="fa-solid fa-heart-pulse"></i>
          </div>
          <span class="font-bold text-xl text-slate-900 tracking-tight">${t('brand')}</span>
        </a>

        <nav class="hidden md:flex items-center gap-7 text-sm font-medium">
          <a href="index.html" class="${navClass('index.html')}">${t('navHome')}</a>
          <a href="search.html" class="${navClass('search.html')}">${t('navSearch')}</a>
          <a href="appointment.html" class="${navClass('appointment.html')}">${t('navAppointments')}</a>
          <a href="profile.html" class="${navClass('profile.html')}">${t('navPortal')}</a>
        </nav>

        <div class="flex items-center gap-2.5">
          <button onclick="toggleLanguage()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
            ${lang === 'en' ? 'عربي' : 'EN'}
          </button>
          ${authSection}
          <button onclick="openQuickBookModal()" class="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition">
            ${t('bookVisit')}
          </button>
          <button onclick="toggleMobileMenu()" class="md:hidden w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>

      <div id="mobile-menu" class="hidden md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3 text-sm font-medium">
        <a href="index.html" class="block ${navClass('index.html')}">${t('navHome')}</a>
        <a href="search.html" class="block ${navClass('search.html')}">${t('navSearch')}</a>
        <a href="appointment.html" class="block ${navClass('appointment.html')}">${t('navAppointments')}</a>
        <a href="profile.html" class="block ${navClass('profile.html')}">${t('navPortal')}</a>
        <a href="auth.html" class="block text-blue-600 font-semibold">${t('loginBtn')}</a>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="bg-white border-t border-slate-100 mt-16">
      <div class="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div class="flex items-center gap-2.5 mb-3">
            <div class="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <i class="fa-solid fa-heart-pulse"></i>
            </div>
            <span class="font-bold text-lg text-slate-900">${t('brand')}</span>
          </div>
          <p class="text-xs text-slate-500 leading-relaxed">${t('footerDesc')}</p>
        </div>

        <div>
          <h4 class="font-bold text-slate-900 text-sm mb-3">${t('footerLinks')}</h4>
          <ul class="space-y-2 text-xs text-slate-500">
            <li><a href="index.html" class="hover:text-blue-600">${t('navHome')}</a></li>
            <li><a href="search.html" class="hover:text-blue-600">${t('navSearch')}</a></li>
            <li><a href="appointment.html" class="hover:text-blue-600">${t('navAppointments')}</a></li>
            <li><a href="auth.html" class="hover:text-blue-600">${t('loginBtn')}</a></li>
          </ul>
        </div>

        <div>
          <h4 class="font-bold text-slate-900 text-sm mb-3">${t('footerContact')}</h4>
          <p class="text-xs text-slate-500 mb-2"><i class="fa-solid fa-location-dot text-blue-600 mx-1"></i> Cairo, Egypt</p>
          <p class="text-xs text-slate-500"><i class="fa-solid fa-phone text-blue-600 mx-1"></i> +20 123 456 7890</p>
        </div>
      </div>
      <div class="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        ${t('footerRights')}
      </div>
    </footer>
  `;

  const headerSlot = document.getElementById("app-header");
  const footerSlot = document.getElementById("app-footer");
  if (headerSlot) headerSlot.innerHTML = headerHTML;
  if (footerSlot) footerSlot.innerHTML = footerHTML;
}

// ===== 5. Toast, Modal & Quick Book (Live Odoo Doctors) =====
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
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
  document.body.appendChild(overlay);
}

function closeModal() {
  const existing = document.getElementById("global-modal");
  if (existing) existing.remove();
}

function toggleMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  if (menu) menu.classList.toggle("hidden");
}

async function openQuickBookModal(defaultDoctor = "") {
  openModal(getLang() === "ar" ? "حجز موعد جديد" : "Book New Appointment", `
    <form onsubmit="handleQuickBook(event)" class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1.5">${getLang() === "ar" ? "الطبيب (من Odoo)" : "Doctor (from Odoo)"}</label>
        <select id="qb-doctor" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
          <option value="">${getLang() === "ar" ? "جاري تحميل الأطباء من Odoo..." : "Loading doctors from Odoo..."}</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1.5">${getLang() === "ar" ? "سبب الزيارة" : "Visit Reason / Title"}</label>
        <input id="qb-title" required type="text" placeholder="e.g. Routine Checkup" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">${getLang() === "ar" ? "اليوم" : "Day"}</label>
          <select id="qb-day" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
            <option value="12">12 Mo</option><option value="13">13 Tu</option><option value="14">14 Wed</option>
            <option value="15" selected>15 Th</option><option value="16">16 Fr</option><option value="17">17 Sa</option><option value="18">18 Su</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">${getLang() === "ar" ? "الوقت" : "Time Slot"}</label>
          <select id="qb-time" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500">
            <option>09:00 - 10:00</option><option>10:00 - 11:00</option><option>12:00 - 13:00</option><option>15:00 - 16:00</option>
          </select>
        </div>
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition">
        ${getLang() === "ar" ? "تأكيد الحجز" : "Confirm Booking"}
      </button>
    </form>
  `);

  const select = document.getElementById("qb-doctor");
  try {
    const res = await fetch(`${API_BASE}/doctors`);
    const json = await res.json();
    if (json.status === "success" && json.data.length > 0) {
      select.innerHTML = json.data.map(doc => `
        <option value="${doc.name}" ${doc.name === defaultDoctor ? 'selected' : ''}>
          ${doc.name}${doc.function ? ` (${doc.function})` : ''}
        </option>
      `).join("");
    } else {
      select.innerHTML = `<option value="General Doctor">No doctors found in Odoo</option>`;
    }
  } catch (err) {
    select.innerHTML = `<option value="Dr. Donia">Dr. Donia (Offline)</option>`;
  }
}

async function handleQuickBook(e) {
  e.preventDefault();
  const state = getState();
  const doctor = document.getElementById("qb-doctor").value;
  const title = document.getElementById("qb-title").value.trim();
  const day = parseInt(document.getElementById("qb-day").value);
  const time = document.getElementById("qb-time").value;

  state.appointments.push({
    id: Date.now(), day, title, doctor, time,
    color: "bg-blue-50/90",
    img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80"
  });
  saveState(state);
  closeModal();

  const odooRes = await bookInOdoo(title, doctor, day, time);
  if (typeof renderAppointments === "function") renderAppointments(day);

  if (odooRes && odooRes.status === "success") {
    showToast(getLang() === "ar" ? `تم حفظ الموعد في Odoo بنجاح!` : `Appointment synced to Odoo!`);
  } else {
    showToast(getLang() === "ar" ? `تم حجز الموعد مع ${doctor}` : `Appointment booked with ${doctor}!`);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderSharedLayout();
  applyLanguage();
});
