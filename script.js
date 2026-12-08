/* ==========================================================
   Form Registrasi Mata Kuliah
   - Autocomplete (rekomendasi) pada kolom nama
   - Dosen menyesuaikan mata kuliah
   - Validasi form + penyimpanan LocalStorage
   ========================================================== */

/* ---------- Data ---------- */
// Daftar mahasiswa untuk rekomendasi (data contoh, ganti sesuai kebutuhan)
const students = [
  { nama: "Ahmad Rizki Pratama",   nrp: "5025251101" },
  { nama: "Aisyah Nur Fadilah",    nrp: "5025251102" },
  { nama: "Andi Wijaya Kusuma",    nrp: "5025251103" },
  { nama: "Anisa Putri Rahayu",    nrp: "5025251104" },
  { nama: "Bagas Satria Nugroho",  nrp: "5025251105" },
  { nama: "Bella Safitri Ananda",  nrp: "5025251106" },
  { nama: "Budi Santoso",          nrp: "5025251107" },
  { nama: "Citra Maharani",        nrp: "5025251108" },
  { nama: "Dewi Lestari",          nrp: "5025251109" },
  { nama: "Dimas Arya Saputra",    nrp: "5025251110" },
  { nama: "Eka Putri Wulandari",   nrp: "5025251111" },
  { nama: "Farhan Maulana Yusuf",  nrp: "5025251112" },
  { nama: "Fitri Handayani",       nrp: "5025251113" },
  { nama: "Gilang Ramadhan",       nrp: "5025251114" },
  { nama: "Hana Salsabila",        nrp: "5025251115" },
  { nama: "Intan Permata Sari",    nrp: "5025251116" },
  { nama: "Irfan Hakim Prasetyo",  nrp: "5025251117" },
  { nama: "Joko Susilo Adi",       nrp: "5025251118" },
  { nama: "Kevin Alexander",       nrp: "5025251119" },
  { nama: "Lina Marlina",          nrp: "5025251120" },
  { nama: "Maya Kartika Dewi",     nrp: "5025251121" },
  { nama: "Nadia Khairunnisa",     nrp: "5025251122" },
  { nama: "Naufal Rizqi Akbar",    nrp: "5025251123" },
  { nama: "Putra Mahendra",        nrp: "5025251124" },
  { nama: "Rani Oktaviani",        nrp: "5025251125" },
  { nama: "Reza Fahlevi",          nrp: "5025251126" },
  { nama: "Salsa Nabila Putri",    nrp: "5025251127" },
  { nama: "Tiara Anggraini",       nrp: "5025251128" },
  { nama: "Yusuf Abdurrahman",     nrp: "5025251129" },
  { nama: "Zahra Amelia",          nrp: "5025251130" },
];

// Mata kuliah beserta dosen pengampunya (nama dosen adalah contoh)
const courses = {
  "Pemrograman Web":          ["Dr. Hendra Kurniawan, S.Kom., M.T.", "Rina Anggraeni, S.T., M.Kom."],
  "Basis Data":               ["Prof. Bambang Sutrisno, Ph.D.", "Dewi Kartikasari, S.Kom., M.Sc."],
  "Struktur Data":            ["Agus Prasetyo, S.T., M.T.", "Rina Anggraeni, S.T., M.Kom."],
  "Jaringan Komputer":        ["Yoga Pratama, S.Kom., M.T."],
  "Rekayasa Perangkat Lunak": ["Dewi Kartikasari, S.Kom., M.Sc.", "Dr. Hendra Kurniawan, S.Kom., M.T."],
};

const STORAGE_KEY = "registrasi-matkul";
const MAX_SUGGESTIONS = 6;

/* ---------- Elemen DOM ---------- */
const form       = document.getElementById("reg-form");
const inputNama  = document.getElementById("nama");
const inputNrp   = document.getElementById("nrp");
const selMatkul  = document.getElementById("matkul");
const selDosen   = document.getElementById("dosen");
const chkAgree   = document.getElementById("agree");
const listBox    = document.getElementById("suggestions");
const regList    = document.getElementById("reg-list");
const emptyBox   = document.getElementById("empty");
const successBox = document.getElementById("success");
const countEl    = document.getElementById("count");
const btnClear   = document.getElementById("btn-clear");

const fields = { nama: inputNama, nrp: inputNrp, matkul: selMatkul, dosen: selDosen, agree: chkAgree };

let registrations = loadRegistrations();
let currentMatches = [];
let activeIndex = -1;

/* ---------- Util ---------- */
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function loadRegistrations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];
  }
}

function saveRegistrations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
  } catch (err) {
    /* localStorage tidak tersedia, data hanya bertahan selama halaman terbuka */
  }
}

/* ==========================================================
   AUTOCOMPLETE NAMA
   Setiap huruf yang diketik dicocokkan dengan daftar nama.
   Urutan rekomendasi:
   0 = nama diawali huruf yang diketik
   1 = salah satu kata (nama tengah/belakang) diawali huruf tersebut
   2 = huruf tersebut ada di tengah kata
   ========================================================== */
function findMatches(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return students
    .map((s) => {
      const name = s.nama.toLowerCase();
      const pos = name.indexOf(q);
      if (pos === -1) return null;

      let score = 2;
      if (pos === 0) score = 0;
      else if (name.includes(" " + q)) score = 1;
      return { ...s, score };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || a.nama.localeCompare(b.nama))
    .slice(0, MAX_SUGGESTIONS);
}

/* Tandai bagian nama yang cocok dengan huruf yang diketik */
function highlight(name, query) {
  const q = query.trim().toLowerCase();
  const pos = name.toLowerCase().indexOf(q);
  if (pos === -1) return escapeHTML(name);

  return (
    escapeHTML(name.slice(0, pos)) +
    "<mark>" + escapeHTML(name.slice(pos, pos + q.length)) + "</mark>" +
    escapeHTML(name.slice(pos + q.length))
  );
}

function renderSuggestions() {
  const query = inputNama.value;

  if (!query.trim()) {
    closeSuggestions();
    return;
  }

  currentMatches = findMatches(query);
  activeIndex = -1;

  if (currentMatches.length === 0) {
    listBox.innerHTML = `<li class="suggestions__empty" role="presentation">Tidak ada rekomendasi, lanjutkan mengetik nama lengkap.</li>`;
  } else {
    listBox.innerHTML =
      `<li class="suggestions__label" role="presentation">Rekomendasi nama</li>` +
      currentMatches
        .map(
          (s, i) => `
          <li class="suggestion" role="option" id="sug-${i}" data-index="${i}" aria-selected="false">
            <span class="suggestion__name">${highlight(s.nama, query)}</span>
            <span class="suggestion__nrp">${escapeHTML(s.nrp)}</span>
          </li>`
        )
        .join("");
  }

  listBox.hidden = false;
  inputNama.setAttribute("aria-expanded", "true");
}

function closeSuggestions() {
  listBox.hidden = true;
  listBox.innerHTML = "";
  currentMatches = [];
  activeIndex = -1;
  inputNama.setAttribute("aria-expanded", "false");
  inputNama.removeAttribute("aria-activedescendant");
}

function setActive(index) {
  const items = listBox.querySelectorAll(".suggestion");
  if (items.length === 0) return;

  activeIndex = (index + items.length) % items.length; // berputar di ujung daftar
  items.forEach((el, i) => {
    const isActive = i === activeIndex;
    el.classList.toggle("active", isActive);
    el.setAttribute("aria-selected", String(isActive));
    if (isActive) {
      el.scrollIntoView({ block: "nearest" });
      inputNama.setAttribute("aria-activedescendant", el.id);
    }
  });
}

function chooseSuggestion(index) {
  const s = currentMatches[index];
  if (!s) return;

  inputNama.value = s.nama;
  inputNrp.value = s.nrp;      // NRP ikut terisi otomatis
  setError("nama", "");
  setError("nrp", "");
  closeSuggestions();
  selMatkul.focus();
}

inputNama.addEventListener("input", () => {
  setError("nama", "");
  renderSuggestions();
});

inputNama.addEventListener("keydown", (e) => {
  const open = !listBox.hidden && currentMatches.length > 0;

  if (e.key === "ArrowDown") {
    if (!open) renderSuggestions();
    e.preventDefault();
    setActive(activeIndex + 1);
  } else if (e.key === "ArrowUp" && open) {
    e.preventDefault();
    setActive(activeIndex - 1);
  } else if (e.key === "Enter" && open && activeIndex >= 0) {
    e.preventDefault();
    chooseSuggestion(activeIndex);
  } else if (e.key === "Escape") {
    closeSuggestions();
  }
});

// mousedown dipakai agar pilihan terbaca sebelum input kehilangan fokus
listBox.addEventListener("mousedown", (e) => {
  const item = e.target.closest(".suggestion");
  if (!item) return;
  e.preventDefault();
  chooseSuggestion(Number(item.dataset.index));
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".autocomplete")) closeSuggestions();
});

/* ==========================================================
   MATA KULIAH -> DOSEN
   ========================================================== */
function fillCourses() {
  Object.keys(courses).forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    selMatkul.appendChild(opt);
  });
}

function fillLecturers() {
  const list = courses[selMatkul.value] || [];

  selDosen.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = list.length ? "Pilih dosen" : "Pilih mata kuliah dahulu";
  selDosen.appendChild(placeholder);

  list.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    selDosen.appendChild(opt);
  });

  selDosen.disabled = list.length === 0;
  // Jika hanya ada satu dosen, langsung dipilihkan
  if (list.length === 1) selDosen.value = list[0];
}

selMatkul.addEventListener("change", () => {
  setError("matkul", "");
  setError("dosen", "");
  fillLecturers();
});

/* ==========================================================
   VALIDASI
   ========================================================== */
function setError(name, message) {
  const field = fields[name].closest(".field");
  field.classList.toggle("invalid", Boolean(message));
  document.getElementById("error-" + name).textContent = message || "";
}

function clearErrors() {
  Object.keys(fields).forEach((name) => setError(name, ""));
}

function validate(data) {
  let valid = true;
  const fail = (name, msg) => { setError(name, msg); valid = false; };

  if (!data.nama) fail("nama", "Nama wajib diisi.");
  else if (data.nama.length < 3) fail("nama", "Nama minimal 3 karakter.");
  else if (!/^[A-Za-z\u00C0-\u024F'.\- ]+$/.test(data.nama)) fail("nama", "Nama hanya boleh berisi huruf.");
  else setError("nama", "");

  if (!data.nrp) fail("nrp", "NRP wajib diisi.");
  else if (!/^\d{10}$/.test(data.nrp)) fail("nrp", "NRP harus berupa 10 digit angka.");
  else setError("nrp", "");

  if (!data.matkul) fail("matkul", "Pilih salah satu mata kuliah.");
  else setError("matkul", "");

  if (!data.dosen) fail("dosen", "Pilih dosen pengampu.");
  else setError("dosen", "");

  if (!data.agree) fail("agree", "Centang pernyataan ini untuk melanjutkan.");
  else setError("agree", "");

  return valid;
}

inputNrp.addEventListener("input", () => {
  inputNrp.value = inputNrp.value.replace(/\D/g, ""); // hanya angka
  setError("nrp", "");
});
selDosen.addEventListener("change", () => setError("dosen", ""));
chkAgree.addEventListener("change", () => setError("agree", ""));

/* ==========================================================
   SUBMIT & RESET
   ========================================================== */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  closeSuggestions();

  const data = {
    nama: inputNama.value.trim().replace(/\s+/g, " "),
    nrp: inputNrp.value.trim(),
    matkul: selMatkul.value,
    dosen: selDosen.value,
    agree: chkAgree.checked,
  };

  if (!validate(data)) {
    const firstInvalid = form.querySelector(".invalid input, .invalid select");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  registrations.unshift({
    id: Date.now().toString(),
    nama: data.nama,
    nrp: data.nrp,
    matkul: data.matkul,
    dosen: data.dosen,
    waktu: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
  });
  saveRegistrations();

  form.reset();            // event reset akan menyembunyikan pesan sukses,
  fillLecturers();         // jadi pesan ditampilkan setelahnya
  clearErrors();
  successBox.textContent = `Registrasi berhasil: ${data.nama} terdaftar di ${data.matkul}.`;
  successBox.hidden = false;
  renderRegistrations();
  inputNama.focus();
});

form.addEventListener("reset", () => {
  closeSuggestions();
  clearErrors();
  successBox.hidden = true;
  // jalankan setelah reset bawaan browser selesai
  setTimeout(fillLecturers, 0);
});

/* ==========================================================
   DAFTAR REGISTRASI
   ========================================================== */
function renderRegistrations() {
  countEl.textContent = registrations.length;
  emptyBox.hidden = registrations.length > 0;
  btnClear.hidden = registrations.length === 0;

  regList.innerHTML = registrations
    .map(
      (r) => `
      <li class="reg-item">
        <div class="reg-item__top">
          <span class="reg-item__name">${escapeHTML(r.nama)}</span>
          <span class="reg-item__nrp">${escapeHTML(r.nrp)}</span>
        </div>
        <div class="reg-item__meta">
          <strong>${escapeHTML(r.matkul)}</strong> · ${escapeHTML(r.dosen)}<br>
          ${escapeHTML(r.waktu)}
        </div>
      </li>`
    )
    .join("");
}

btnClear.addEventListener("click", () => {
  registrations = [];
  saveRegistrations();
  successBox.hidden = true;
  renderRegistrations();
});

/* ---------- Init ---------- */
fillCourses();
fillLecturers();
renderRegistrations();
