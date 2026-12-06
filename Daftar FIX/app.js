/* ==========================================================================
   1. KONFIGURASI & KATALOG DATA (SESUAI PDF MBI BIG FAIR 18)
   ========================================================================== */
const FALLBACK_LOGOS = {
  c1: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M32 10 L42 28 L32 48 L22 28 Z" fill="#6366f1"/><path d="M18 32 Q32 16 46 32 Q32 46 18 32 Z" fill="none" stroke="#34d399" stroke-width="3"/><circle cx="32" cy="14" r="3" fill="#facc15"/></svg>`,
  c2: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M26 16 H38 L36 30 L42 40 H22 L28 30 Z" fill="#e11d48"/><path d="M16 36 C16 20 48 20 48 36" fill="none" stroke="#3b82f6" stroke-width="4"/><circle cx="32" cy="44" r="4" fill="#a855f7"/></svg>`,
  c3: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M32 12 L38 30 L32 50 L26 30 Z" fill="#10b981"/><path d="M18 28 Q32 44 46 28" fill="none" stroke="#c084fc" stroke-width="3.5"/><circle cx="32" cy="22" r="2.5" fill="#fef08a"/></svg>`,
  c4: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M36 14 L46 26 L30 40 L22 32 Z" fill="#e2e8f0"/><path d="M16 38 Q32 52 48 34" fill="none" stroke="#9333ea" stroke-width="4"/><rect x="18" y="24" width="14" height="10" rx="2" fill="#84cc16"/></svg>`,
  c5: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M18 24 C28 16 38 28 46 20" fill="none" stroke="#2563eb" stroke-width="4"/><circle cx="32" cy="24" r="4" fill="#ef4444"/><path d="M22 44 L44 34 L38 48 Z" fill="#eab308"/></svg>`,
  c6: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M16 38 L32 46 L48 38 L44 26 L32 34 L20 26 Z" fill="#f97316"/><path d="M32 12 L40 24 L32 32 L24 24 Z" fill="#facc15"/></svg>`,
  c7: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><circle cx="32" cy="32" r="14" fill="none" stroke="#22c55e" stroke-width="4"/><path d="M16 32 Q32 18 48 32 Q32 46 16 32 Z" fill="none" stroke="#eab308" stroke-width="3"/><circle cx="32" cy="32" r="3" fill="#fef08a"/></svg>`,
  c8: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M32 12 L38 34 L32 50 L26 34 Z" fill="#d4af37"/><path d="M20 24 C14 34 22 46 32 46" fill="none" stroke="#3b82f6" stroke-width="3.5"/><path d="M44 24 C50 34 42 46 32 46" fill="none" stroke="#8b5cf6" stroke-width="3.5"/></svg>`,
  c9: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M32 14 C44 22 44 36 32 42 C20 36 20 22 32 14 Z" fill="none" stroke="#f59e0b" stroke-width="3.5"/><path d="M16 42 Q32 52 48 42" fill="none" stroke="#ea580c" stroke-width="4"/><circle cx="32" cy="28" r="3" fill="#fef08a"/></svg>`,
  c10: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#171e19"/><path d="M32 12 L42 28 L32 44 L22 28 Z" fill="#15803d"/><path d="M16 36 Q32 52 48 36" fill="none" stroke="#b45309" stroke-width="4"/><circle cx="32" cy="18" r="3" fill="#fde047"/></svg>`,
  e1: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#f7f5ef"/><path d="M22 12 L26 24 L18 24 Z M42 12 L46 24 L38 24 Z" fill="#557a36"/><path d="M20 28 H44 L40 46 H24 Z" fill="#4d6b32"/><path d="M18 46 Q14 54 24 54 M46 46 Q50 54 40 54" fill="none" stroke="#d9b38c" stroke-width="4" stroke-linecap="round"/></svg>`,
  e2: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#1e2923"/><polygon points="32,12 44,19 44,31 32,38 20,31 20,19" fill="none" stroke="#f97316" stroke-width="3.5"/><rect x="22" y="36" width="20" height="14" rx="2" fill="#dc2626"/></svg>`,
  e3: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#1e2923"/><circle cx="32" cy="32" r="16" fill="none" stroke="#fbbf24" stroke-width="3"/><path d="M20 26 L32 32 L44 26 V40 L32 46 L20 40 Z" fill="#f97316"/></svg>`,
  e4: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#7f1d1d"/><circle cx="32" cy="32" r="22" fill="none" stroke="#ffffff" stroke-width="2.5"/><circle cx="32" cy="24" r="6" fill="#fef3c7"/><path d="M20 44 C22 36 42 36 44 44" fill="#fca5a5"/></svg>`,
  collective: `<svg viewBox="0 0 64 64"><rect x="13" y="12" width="38" height="42" rx="5" fill="#e8f3e8" stroke="#1f533b" stroke-width="2"/><path d="M22 24h20M22 32h20M22 40h14" stroke="#1f533b" stroke-width="3" stroke-linecap="round"/></svg>`
};

const COMPETITION_BATCHES = [
  { label: 'Batch 1', startsAt: new Date('2026-12-01T00:00:00+07:00'), endsAt: new Date('2027-01-01T00:00:00+07:00'), dates: '1–31 Desember 2026' },
  { label: 'Batch 2', startsAt: new Date('2027-01-01T00:00:00+07:00'), endsAt: new Date('2027-02-01T00:00:00+07:00'), dates: '1–31 Januari 2027' },
  { label: 'Batch 3', startsAt: new Date('2027-02-01T00:00:00+07:00'), endsAt: new Date('2027-03-16T00:00:00+07:00'), dates: '1 Februari–15 Maret 2027' }
];

const CATALOG = {
  competitions: [
    { id: 'c1', name: 'IRHAMNA (Olimpiade PAI)', type: 'kelompok', maxMember: 2, groupLabel: 'Kelompok (2 Peserta)', price: 90000, logo: 'assets/logo-irhamna.png', waLink: 'https://whatsapp.com', deadline: '2027-04-05T23:59:59', taskTitle: 'Penyisihan Olimpiade PAI' },
    { id: 'c2', name: 'OCIANS (Olimpiad of Social & Science)', type: 'kelompok', maxMember: 3, groupLabel: 'Kelompok (3 Peserta)', price: 105000, logo: 'assets/ocians.png', waLink: 'https://whatsapp.com', deadline: '2027-04-05T23:59:59', taskTitle: 'Penyisihan IPA, Matematika & IPS' },
    { id: 'c3', name: 'ERUDITE (English Tournament)', type: 'kelompok', maxMember: 2, groupLabel: 'Kelompok (2 Peserta)', price: 90000, logo: 'assets/erudite.png', waLink: 'https://whatsapp.com', deadline: '2027-04-05T23:59:59', taskTitle: 'Ujian Tertulis Bahasa Inggris' },
    { id: 'c4', name: 'STORM (Story Telling)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/storm.png', waLink: 'https://whatsapp.com', deadline: '2027-04-05T23:59:59', taskTitle: 'Upload Naskah Story Telling' },
    { id: 'c5', name: 'ESCIMO (English Speech)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/escimo.png', waLink: 'https://whatsapp.com', deadline: '2027-04-05T23:59:59', taskTitle: 'Pengumpulan Naskah Pidato Inggris' },
    { id: 'c6', name: 'BARIKNA (Qiraatul Kutub)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/barikna.png', waLink: 'https://whatsapp.com', deadline: '2027-04-06T23:59:59', taskTitle: 'Verifikasi Peserta Kitab Matan Taqrib' },
    { id: 'c7', name: 'MUTTAQINA (MTQ)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/muttaqina.png', waLink: 'https://whatsapp.com', deadline: '2027-04-06T23:59:59', taskTitle: 'Konfirmasi Maqra Tilawah' },
    { id: 'c8', name: 'FESBAN (Festival Al-Banjari)', type: 'kelompok', maxMember: 3, groupLabel: 'Kelompok (3 Peserta)', price: 70000, logo: 'assets/fesban.png', waLink: 'https://whatsapp.com', deadline: '2027-04-06T23:59:59', taskTitle: 'Pengumpulan Lirik & Jingle Banjari' },
    { id: 'c9', name: 'QOBILNA (Kaligrafi)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/qabilna.png', waLink: 'https://whatsapp.com', deadline: '2027-04-07T23:59:59', taskTitle: 'Verifikasi Kategori Khat Kaligrafi' },
    { id: 'c10', name: 'BALLIGHNA (Pidato Arab)', type: 'individu', maxMember: 1, price: 70000, logo: 'assets/irhamna.png', waLink: 'https://whatsapp.com', deadline: '2027-04-07T23:59:59', taskTitle: 'Pengumpulan Teks Pidato Bahasa Arab' }
  ],
  events: [
    { id: 'e1', name: 'GALANG CERIA', type: 'kelompok', maxMember: 3, groupLabel: '1 Regu', price: 120000, logo: 'assets/galcer.png', waLink: 'https://whatsapp.com', deadline: '2027-04-18T23:59:59', taskTitle: 'Registrasi Ulang 1 Regu Galang Ceria', available: true },
    { id: 'e2', name: 'IPNAS (Inspirasi Nasional)', type: 'individu', maxMember: 1, price: 45000, logo: 'assets/ipnas.png', waLink: 'https://whatsapp.com', deadline: '2027-04-20T23:59:59', taskTitle: 'Konfirmasi Kehadiran IPNAS', available: false },
    { id: 'e3', name: 'BEDBUK (Bedah Buku)', type: 'individu', maxMember: 1, price: 40000, logo: 'assets/bedbuk.png', waLink: 'https://whatsapp.com', deadline: '2027-04-22T23:59:59', taskTitle: 'Konfirmasi Tiket Sesi Bedah Buku', available: false },
    { id: 'e4', name: 'ILC (Indonesian Leadership Competition)', type: 'kelompok', maxMember: 3, groupLabel: 'Kelompok (3 Anggota)', price: 110000, logo: 'assets/ilc.png', waLink: 'https://whatsapp.com', deadline: '2027-04-24T23:59:59', taskTitle: 'Pengumpulan Berkas Tim ILC', available: true }
  ]
};

function getCompetitionBatch(now = new Date()) {
  return COMPETITION_BATCHES.findIndex(batch => now >= batch.startsAt && now < batch.endsAt);
}

function getCompetitionPrice(itemId, batchIndex = getCompetitionBatch()) {
  if (batchIndex < 0) return null;
  const prices = itemId === 'c2'
    ? [105000, 120000, 135000]
    : itemId === 'c1' || itemId === 'c3'
      ? [90000, 105000, 115000]
      : [70000, 80000, 90000];
  return prices[batchIndex];
}

function getCatalogPrice(item, category) {
  return category === 'competition' ? getCompetitionPrice(item.id) : item.price;
}

let APP_STATE = {
  profile: { email: 'peserta@mbibigfair.id', whatsapp: '', institution: '', province: '', city: '' },
  registrations: []
};

/* ==========================================================================
   2. SINKRONISASI DATA DARI SERVER GO (/api/registrations)
   ========================================================================== */
async function requireServerSession() {
  try {
    const res = await fetch('/api/registrations');
    const data = await res.json();
    if (!data.loggedIn) {
      window.location.href = 'login.html';
      return false;
    }
    APP_STATE.profile = data.profile;
    APP_STATE.registrations = (data.registrations || []).map(row => {
      const catItem = row.category === 'collective'
        ? {
            id: 'collective',
            name: 'Pendaftaran Kolektif',
            type: 'kolektif',
            groupLabel: 'Banyak Tim',
            deadline: '',
            taskTitle: 'Verifikasi berkas kolektif',
            waLink: 'https://whatsapp.com'
          }
        : findCatalogItem(row.category, row.item_id) || CATALOG.competitions[0];
      return {
        regId: row.reg_id,
        category: row.category,
        itemId: row.item_id,
        itemName: row.item_name,
        itemType: row.item_type,
        groupLabel: catItem.groupLabel || 'Kelompok',
        price: Number(row.price),
        deadline: catItem.deadline,
        taskTitle: catItem.taskTitle,
        waLink: catItem.waLink,
        status: row.status,
        teamName: row.team_name || '',
        members: row.item_type === 'kelompok' ? [row.member2, row.member3].filter(Boolean) : [],
        extra: parseRegistrationExtra(row.extra_json),
        leader: {
          fullName: row.full_name,
          birthDate: row.birth_date,
          domicile: row.domicile,
          institution: row.institution,
          whatsapp: row.whatsapp,
          email: data.profile.email
        }
      };
    });
    return true;
  } catch {
    window.location.href = 'login.html';
    return false;
  }
}

function getRegistrations() {
  return APP_STATE.registrations;
}

function getAccountProfile() {
  return APP_STATE.profile;
}

function getAccountEmail() {
  return APP_STATE.profile?.email || 'peserta@mbibigfair.id';
}

function findCatalogItem(category, id) {
  const list = category === 'event' ? CATALOG.events : CATALOG.competitions;
  return list.find(item => item.id === id) || null;
}

function parseRegistrationExtra(raw) {
  try {
    const extra = JSON.parse(raw || '{}');
    return extra && typeof extra === 'object' && !Array.isArray(extra) ? extra : {};
  } catch (error) {
    console.error('Gagal membaca detail pendaftaran:', error);
    return {};
  }
}

/* ==========================================================================
   3. HELPER / UTILITAS & LOGO RENDERER
   ========================================================================== */
function formatRupiah(angka) {
  return `Rp ${Number(angka || 0).toLocaleString('id-ID')}`;
}

function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, String.fromCharCode(38) + 'amp;')
    .replace(/</g, String.fromCharCode(38) + 'lt;')
    .replace(/>/g, String.fromCharCode(38) + 'gt;')
    .replace(/"/g, String.fromCharCode(38) + 'quot;')
    .replace(/'/g, String.fromCharCode(38) + '#39;');
}

function renderItemLogo(item) {
  const svgFallback = FALLBACK_LOGOS[item.id] || escapeText(item.name.slice(0, 3).toUpperCase());
  if (item.logo) {
    return `<img src="${escapeText(item.logo)}" alt="Logo ${escapeText(item.name)}" data-fallback-id="${escapeText(item.id)}" onerror="this.outerHTML = FALLBACK_LOGOS[this.dataset.fallbackId] || 'MBF'">`;
  }
  return svgFallback;
}

function logoMarkup(registration) {
const item = registration.category === 'collective'
  ? { id: 'collective', name: 'Pendaftaran Kolektif' }
  : findCatalogItem(registration.category, registration.itemId) || CATALOG.competitions[0];
return renderItemLogo(item);
}
function syncTopbarProfile() {
const email = getAccountEmail();
const nameEl = document.getElementById('navUserName');
const avatarEl = document.getElementById('navAvatar');
if (nameEl) nameEl.textContent = email;
if (avatarEl) avatarEl.textContent = email.slice(0, 2).toUpperCase();
initMobileDrawer();
}
function showForestAlert(title, message, onClose) {
const modal = document.getElementById('forestModal');
if (!modal) {
alert(`${title}\n${message}`);
if (typeof onClose === 'function') onClose();
return;
}
document.getElementById('forestModalTitle').textContent = title;
document.getElementById('forestModalMsg').textContent = message;
modal.classList.remove('hidden');
const closeBtn = document.getElementById('forestModalClose');
closeBtn.onclick = () => {
modal.classList.add('hidden');
if (typeof onClose === 'function') onClose();
};
}
/* ==========================================================================
4. KOMPONEN UI (SIDEBAR)
========================================================================== */
function createSidebarSublist(items, activeRegId, emptyText) {
if (!items.length) {
return `<div class="nav-empty">${escapeText(emptyText)}</div>`;
}
return items.map(reg => {
const isActive = reg.regId === activeRegId ? 'active' : '';
return `<a class="nav-subitem ${isActive}" href="dashboard.html?reg=${encodeURIComponent(reg.regId)}"> <span class="mini-logo">${logoMarkup(reg)}</span> <span class="nav-subitem-text"> <span class="nav-subitem-name">${escapeText(reg.itemName)}</span> <span class="nav-subitem-email">${escapeText(getAccountEmail())}</span> </span> </a>`;
}).join('');
}
function renderForestSidebar(activePage, activeRegId) {
const regs = getRegistrations();
const comps = regs.filter(r => r.category === 'competition');
const events = regs.filter(r => r.category === 'event');
return `
  <div>
    <nav class="sidebar-nav">
      <a href="dashboard.html" class="nav-item ${activePage === 'overview' ? 'active' : ''}"><span>⊞</span> Overview</a>
      <a href="profile.html" class="nav-item ${activePage === 'profile' ? 'active' : ''}"><span>👤</span> Profile</a>
      <div class="nav-section">
        <div class="nav-section-header"><span>🏆 My Competition</span><span>⌄</span></div>
        <div class="nav-sublist">${createSidebarSublist(comps, activeRegId, 'No competitions yet')}</div>
      </div>
      <div class="nav-section">
        <div class="nav-section-header"><span>🌲 My Event</span><span>⌄</span></div>
        <div class="nav-sublist">${createSidebarSublist(events, activeRegId, 'No event tracks yet')}</div>
      </div>
      <div class="nav-section">
        <a href="/api/logout" class="nav-item" style="color: #dc2626;"><span>🚪</span> Keluar Akun</a>
      </div>
    </nav>
  </div>
`;
}
/* ==========================================================================
5. INISIALISASI PER HALAMAN
========================================================================== */
async function initCatalogPage() {
const dashBtn = document.getElementById('navDashboardLink');
const notice = document.getElementById('catalogSessionNotice');
let regs = [];
try {
const res = await fetch('/api/registrations');
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
if (data.loggedIn) {
  regs = (data.registrations || []).map(row => ({
    category: row.category,
    itemId: row.item_id
  }));
  if (dashBtn) dashBtn.classList.remove('hidden');
}
} catch (err) {
console.error('Gagal memuat status pendaftaran akun:', err);
if (notice) {
  notice.textContent = 'Status pendaftaran akun tidak dapat dimuat. Daftar lomba tetap bisa dilihat.';
  notice.classList.remove('hidden');
}
}
const renderCards = (items, category, targetId) => {
const el = document.getElementById(targetId);
if (!el) return;
el.innerHTML = items.map(item => {
const count = regs.filter(r => r.category === category && r.itemId === item.id).length;
const badgeClass = category === 'competition' || item.type !== 'kelompok' ? 'cat-individu' : 'cat-kelompok';
const badgeLabel = category === 'competition'
  ? `${item.maxMember} Peserta per Tim`
  : item.type === 'kelompok'
    ? (item.groupLabel || `Kelompok (${item.maxMember} Orang)`)
    : 'Individu';
const itemPrice = getCatalogPrice(item, category);
const priceLabel = itemPrice === null
  ? 'Pendaftaran ditutup'
  : category === 'competition'
    ? `${COMPETITION_BATCHES[getCompetitionBatch()].label} · ${formatRupiah(itemPrice)}`
    : formatRupiah(itemPrice);
return `<article class="comp-card">
  <div class="comp-card-head">
    <div class="logo-slot" style="border-style: solid;">${renderItemLogo(item)}</div>
    <div>
      <h3 class="comp-card-title">${escapeText(item.name)}</h3>
      <span class="cat-tag ${badgeClass}">${escapeText(badgeLabel)}</span>
      ${count > 0 ? `✓ ${count} Terdaftar` : ''}
    </div>
  </div>
  <div class="comp-card-footer">
    <strong class="comp-card-price">${priceLabel}</strong>
    ${itemPrice === null ? '<span class="btn btn-outline" aria-disabled="true">Pendaftaran Ditutup</span>' : `<a href="register.html?cat=${encodeURIComponent(category)}&id=${encodeURIComponent(item.id)}" class="btn btn-dark">${category === 'competition' ? 'Daftar Single' : 'Daftar Sekarang'}</a>`}
  </div>
</article>`;
}).join('');
};
renderCards(CATALOG.competitions, 'competition', 'competitionCatalog');
renderCards(CATALOG.events.filter(item => item.available), 'event', 'eventCatalog');

}

function renderStandardRegistrationForm(item, batchIndex, profile, category) {
const participantCount = item.maxMember;
const participants = Array.from({ length: participantCount }, (_, index) => {
  const number = index + 1;
  return `
    <div class="doc-card">
      <h3 class="block-title">Peserta ${number}</h3>
      <div class="field-group">
        <label for="participantName${number}" class="field-label">Nama Peserta <span class="req">*</span></label>
        <input type="text" id="participantName${number}" class="input-box" required>
      </div>
      <div class="field-group">
        <label for="participantGender${number}" class="field-label">Jenis Kelamin Peserta <span class="req">*</span></label>
        <select id="participantGender${number}" class="input-box" required>
          <option value="">Pilih jenis kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
      </div>
      <div class="field-group">
        <label for="participantPhoto${number}" class="field-label">Upload Foto 3x4 <span class="req">*</span></label>
        <input type="file" id="participantPhoto${number}" class="input-box" accept=".jpg,.jpeg,.png" required>
      </div>
      <div class="field-group">
        <label for="studentCard${number}" class="field-label">Upload Kartu Pelajar <span class="req">*</span></label>
        <input type="file" id="studentCard${number}" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
      </div>
      <div class="field-group">
        <label for="twibbonProof${number}" class="field-label">Bukti Twibbon Peserta ${number} <span class="req">*</span></label>
        <input type="file" id="twibbonProof${number}" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
      </div>
    </div>`;
}).join('');
const batch = category === 'competition' ? COMPETITION_BATCHES[batchIndex] : null;
const price = getCatalogPrice(item, category);
const paymentDescription = batch
  ? `${batch.label} berlaku ${batch.dates}.`
  : 'Pendaftaran Sub-Event ILC.';

return `
  <div class="two-col-section">
    <section>
      <h2 class="block-title">Data Sekolah</h2>
      <div class="field-group">
        <label for="schoolName" class="field-label">Sekolah <span class="req">*</span></label>
        <input type="text" id="schoolName" class="input-box" value="${escapeText(profile?.institution || '')}" required>
      </div>
      <div class="field-group">
        <label for="schoolEmail" class="field-label">Email Kontak <span class="req">*</span></label>
        <input type="email" id="schoolEmail" class="input-box" value="${escapeText(profile?.email || '')}" required>
      </div>
      <p class="section-subtitle">Kontak akun: ${escapeText(profile?.whatsapp || 'Nomor HP belum diisi')} · ${escapeText([profile?.city, profile?.province].filter(Boolean).join(', ') || 'Kota dan provinsi belum diisi')}.</p>
    </section>
    <section>
      <h2 class="block-title">Data Pembimbing</h2>
      <div class="field-group">
        <label for="mentorName" class="field-label">Nama Pembimbing <span class="req">*</span></label>
        <input type="text" id="mentorName" class="input-box" required>
      </div>
      <div class="field-group">
        <label for="mentorGender" class="field-label">Jenis Kelamin Pembimbing <span class="req">*</span></label>
        <select id="mentorGender" class="input-box" required>
          <option value="">Pilih jenis kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
      </div>
    </section>
  </div>

  <section class="two-col-section">
    <div>
      <h2 class="block-title">Data Peserta (${participantCount} orang)</h2>
      <div class="catalog-grid proof-grid">${participants}</div>
    </div>
  </section>

  <div class="two-col-section">
    <section>
      <h2 class="block-title">Bukti Publikasi</h2>
      <div class="field-group">
        <label for="posterFile" class="field-label">Upload Poster <span class="req">*</span></label>
        <input type="file" id="posterFile" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
      </div>
      <div class="field-group">
        <label for="instagramFollowFile" class="field-label">Bukti Follow Instagram Resmi MBI <span class="req">*</span></label>
        <input type="file" id="instagramFollowFile" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
      </div>
      <div class="field-group">
        <label for="tiktokFollowFile" class="field-label">Bukti Follow TikTok Resmi <span class="req">*</span></label>
        <input type="file" id="tiktokFollowFile" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
      </div>
    </section>
    <aside class="doc-card team-info-note">
      <h3>Akun Resmi MBI Big Fair 18</h3>
      <p>Ikuti Instagram <strong>@mbibigfair_</strong>, <strong>@mbi.amanatulummah.pacet</strong>, dan TikTok <strong>@mbibigxviii</strong>.</p>
      <p><strong>Syarat wajib:</strong> Follow akun Instagram <strong>@mbi.amanatulummah.pacet</strong> sebelum menyelesaikan pendaftaran.</p>
    </aside>
  </div>

  <div class="doc-card">
    <h2 class="block-title">Batch &amp; Pembayaran</h2>
    <p class="section-subtitle">${paymentDescription} Jumlah bayar: <strong>${formatRupiah(price)}</strong>.</p>
    <div class="field-group">
      <label for="paymentMethod" class="field-label">Metode Pembayaran <span class="req">*</span></label>
      <select id="paymentMethod" class="input-box" required>
        <option value="QRIS">QRIS Otomatis (Semua E-Wallet &amp; Bank)</option>
        <option value="BSI">Transfer Bank BSI (Panitia MBF 18)</option>
        <option value="BRI">Transfer Bank BRI (Panitia MBF 18)</option>
      </select>
    </div>
    <div id="qrisBox" class="qris-panel">
      <div class="qris-code-placeholder">
        <strong>Tempat QRIS Resmi</strong>
        <span>Gambar QR Code ditampilkan di sini</span>
      </div>
      <p>Gunakan QR Code resmi panitia untuk menyelesaikan pembayaran.</p>
    </div>
    <div id="bankBox" class="bank-account-info hidden">
      <strong>Nomor Rekening Panitia: 1234567890 a.n. Panitia MBI Big Fair 18</strong>
      <small>Nomor contoh sementara — ganti dengan rekening resmi sebelum publikasi.</small>
    </div>
    <p class="section-subtitle">Unggah bukti pembayaran sebesar <strong>${formatRupiah(price)}</strong>.</p>
    <div class="field-group">
      <label for="paymentFile" class="field-label">Bukti Pembayaran <span class="req">*</span></label>
      <input type="file" id="paymentFile" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
    </div>
  </div>

  <div class="form-actions">
    <a href="daftar.html" class="btn btn-outline">Batal</a>
    <button type="submit" class="btn btn-dark">Kirim Pendaftaran</button>
  </div>`;
}

async function initRegisterPage() {
if (!(await requireServerSession())) return;
const params = new URLSearchParams(window.location.search);
const category = params.get('cat') === 'event' ? 'event' : 'competition';
const item = findCatalogItem(category, params.get('id'));
const formEl = document.getElementById('registerForm');
if (!item || (category === 'event' && !item.available)) {
  document.getElementById('itemTitle').textContent = 'Sub-event tidak tersedia';
  document.getElementById('itemPrice').textContent = 'Pendaftaran tidak tersedia';
  document.getElementById('payAmountText').textContent = 'Pendaftaran tidak tersedia';
  formEl.innerHTML = `
    <div class="doc-card">
      <h2 class="block-title">Sub-event ini tidak diselenggarakan.</h2>
      <p class="section-subtitle">Sub-event yang tersedia hanya Galang Ceria dan ILC.</p>
      <a href="daftar.html#competitions" class="btn btn-outline">Kembali ke katalog</a>
    </div>`;
  return;
}
const batchIndex = category === 'competition' ? getCompetitionBatch() : -1;
const price = category === 'competition' ? getCompetitionPrice(item.id, batchIndex) : item.price;
document.getElementById('itemTitle').textContent = item.name;
document.getElementById('itemPrice').textContent = price === null ? 'Pendaftaran ditutup' : formatRupiah(price);
document.getElementById('payAmountText').textContent = price === null ? 'Pendaftaran ditutup' : formatRupiah(price);
const logoBannerSlot = document.querySelector('.register-banner-left .logo-slot');
if (logoBannerSlot) {
logoBannerSlot.style.borderStyle = 'solid';
logoBannerSlot.innerHTML = renderItemLogo(item);
}
const badge = document.getElementById('itemTypeBadge');
badge.textContent = category === 'competition'
  ? `${item.maxMember} Peserta per Tim`
  : item.type === 'kelompok'
    ? (item.groupLabel || 'Kelompok (3 Peserta)')
    : 'Individu';
badge.className = `cat-tag ${category === 'competition' || item.type !== 'kelompok' ? 'cat-individu' : 'cat-kelompok'}`;
const accountEmail = getAccountEmail();
if (category === 'competition' || item.id === 'e4') {
  if (category === 'competition' && batchIndex < 0) {
    formEl.innerHTML = `
      <div class="doc-card">
        <h2 class="block-title">Pendaftaran lomba belum dibuka atau sudah ditutup</h2>
        <p class="section-subtitle">Batch 1 dimulai 1 Desember 2026 dan Batch 3 berakhir 15 Maret 2027.</p>
        <a href="daftar.html" class="btn btn-outline">Kembali ke daftar lomba</a>
      </div>`;
    return;
  }
  const saved = getAccountProfile();
  formEl.innerHTML = renderStandardRegistrationForm(item, batchIndex, saved, category);
  document.getElementById('paymentMethod').addEventListener('change', event => {
    const isQris = event.target.value === 'QRIS';
    document.getElementById('bankBox')?.classList.toggle('hidden', isQris);
    document.getElementById('qrisBox')?.classList.toggle('hidden', !isQris);
  });
  formEl.addEventListener('submit', async event => {
    event.preventDefault();
    const formData = new FormData();
    formData.append('category', category);
    formData.append('itemId', item.id);
    formData.append('itemName', item.name);
    formData.append('itemType', category === 'competition'
      ? (item.maxMember > 1 ? 'kelompok' : 'individu')
      : item.type);
    if (category === 'competition') {
      formData.append('registrationMode', 'single');
    }
    formData.append('price', String(price));
    formData.append('teamName', document.getElementById('schoolName').value.trim());
    formData.append('institution', document.getElementById('schoolName').value.trim());
    formData.append('schoolEmail', document.getElementById('schoolEmail').value.trim());
    formData.append('mentorName', document.getElementById('mentorName').value.trim());
    formData.append('mentorGender', document.getElementById('mentorGender').value);
    formData.append('whatsapp', saved?.whatsapp || '');
    formData.append('province', saved?.province || '');
    formData.append('city', saved?.city || '');
    formData.append('paymentMethod', document.getElementById('paymentMethod').value);
    if (category === 'competition') {
      formData.append('batch', COMPETITION_BATCHES[batchIndex].label);
    }
    formData.append('posterProof', document.getElementById('posterFile').files[0]);
    formData.append('instagramFollowProof', document.getElementById('instagramFollowFile').files[0]);
    formData.append('tiktokFollowProof', document.getElementById('tiktokFollowFile').files[0]);
    formData.append('paymentProof', document.getElementById('paymentFile').files[0]);
    for (let index = 1; index <= item.maxMember; index += 1) {
      formData.append(`participantName${index}`, document.getElementById(`participantName${index}`).value.trim());
      formData.append(`participantGender${index}`, document.getElementById(`participantGender${index}`).value);
      formData.append(`participantPhoto${index}`, document.getElementById(`participantPhoto${index}`).files[0]);
      formData.append(`studentCard${index}`, document.getElementById(`studentCard${index}`).files[0]);
      formData.append(`twibbonProof${index}`, document.getElementById(`twibbonProof${index}`).files[0]);
    }

    const response = await fetch('/api/register', { method: 'POST', body: formData });
    const data = await response.json();
    if (data.success) {
      window.location.href = `dashboard.html?reg=${encodeURIComponent(data.regId)}`;
    } else {
      alert(data.message || 'Gagal menyimpan pendaftaran.');
    }
  });
  return;
}
// MODE KHUSUS GALANG CERIA (e1)
  // MODE KHUSUS GALANG CERIA (e1)
  if (item.id === 'e1') {
    formEl.innerHTML = `
      <div class="two-col-section">
        <div>
          <h3 class="block-title">1. Data Pangkalan & Gugus Depan</h3>
          <p class="section-subtitle">Terhubung dengan akun: <strong>${escapeText(accountEmail)}</strong></p>
          <div class="field-group">
            <label class="field-label">Nama Pangkalan (Sekolah) <span class="req">*</span></label>
            <input type="text" id="gcPangkalan" class="input-box" placeholder="Contoh: SMPN 1 Pacet" required>
          </div>
          <div class="field-group">
            <label class="field-label">Alamat Pangkalan <span class="req">*</span></label>
            <input type="text" id="gcAlamat" class="input-box" placeholder="Alamat lengkap sekolah" required>
          </div>
          <div class="field-group">
            <label class="field-label">Gugus Depan <span class="req">*</span></label>
            <input type="text" id="gcGudep" class="input-box" placeholder="Nomor Gugus Depan" required>
          </div>
          <div class="field-group">
            <label class="field-label">Nomor WhatsApp Koordinator <span class="req">*</span></label>
            <input type="tel" id="whatsapp" class="input-box" value="${escapeText(getAccountProfile()?.whatsapp || '')}" placeholder="08xxxxxxxxxx" required>
          </div>
        </div>

        <div>
          <h3 class="block-title">2. Data Regu 1 (Wajib) & Regu 2 (Opsional)</h3>
          <div class="field-group">
            <label class="field-label">Nama Regu 1 <span class="req">*</span></label>
            <input type="text" id="gcRegu1" class="input-box" placeholder="Nama Regu 1" required>
          </div>
          <div class="field-group">
            <label class="field-label">Nama Anggota Regu 1 (Upload File Daftar Nama Lengkap) <span class="req">*</span></label>
            <input type="file" id="gcAnggotaRegu1File" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required>
          </div>
          <div class="field-group">
            <label class="field-label">Biodata Regu 1 (Add File) <span class="req">*</span></label>
            <input type="file" id="gcBiodataRegu1File" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required>
          </div>
          <hr style="border: 0; border-top: 1px dashed var(--border-color); margin: 18px 0;">
          <div class="field-group">
            <label class="field-label">Nama Regu 2 <span class="opt">(Tidak Wajib / Opsional)</span></label>
            <input type="text" id="gcRegu2" class="input-box" placeholder="Nama Regu 2">
          </div>
          <div class="field-group">
            <label class="field-label">Nama Anggota Regu 2 (Upload File) <span class="opt">(Tidak Wajib / Opsional)</span></label>
            <input type="file" id="gcAnggotaRegu2File" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
          </div>
          <div class="field-group">
            <label class="field-label">Biodata Regu 2 (Add File) <span class="opt">(Tidak Wajib / Opsional)</span></label>
            <input type="file" id="gcBiodataRegu2File" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
          </div>
        </div>
      </div>

      <div class="two-col-section">
        <div>
          <h3 class="block-title">3. Pembina Pendamping & Official Pangkalan</h3>
          <div class="field-group">
            <label class="field-label">Nama Pembina Pendamping Pangkalan (Nama Lengkap) <span class="req">*</span></label>
            <input type="text" id="gcPembina" class="input-box" required>
          </div>
          <div class="field-group">
            <label class="field-label">Biodata Pembina Pendamping Pangkalan (Add File) <span class="req">*</span></label>
            <input type="file" id="gcBiodataPembinaFile" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required>
          </div>
          <div class="field-group">
            <label class="field-label">Nama Official Pangkalan (Nama Lengkap) <span class="req">*</span></label>
            <input type="text" id="gcOfficial" class="input-box" required>
          </div>
          <div class="field-group">
            <label class="field-label">Surat Pernyataan Official Pangkalan (Add File) <span class="req">*</span></label>
            <input type="file" id="gcSuratOfficialFile" class="input-box" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required>
          </div>
        </div>

        <div>
          <h3 class="block-title">4. Bukti Publikasi & Twibbon</h3>
          <div class="field-group">
            <label class="field-label">Bukti Follow Instagram & Subscribe YouTube @galangceria18 <span class="req">*</span></label>
            <input type="file" id="gcFollowProof" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
          </div>
          <div class="field-group">
            <label class="field-label">Bukti Upload Instastory / Postingan Instagram <span class="req">*</span></label>
            <input type="file" id="gcStoryProof" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
          </div>
          <div class="field-group">
            <label class="field-label">Bukti Upload Twibbon Galang Ceria XVIII Regu 1 <span class="req">*</span></label>
            <input type="file" id="gcTwibbonRegu1" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
          </div>
          <div class="field-group">
            <label class="field-label">Bukti Upload Twibbon Galang Ceria XVIII Regu 2 <span class="opt">(Tidak Wajib / Opsional)</span></label>
            <input type="file" id="gcTwibbonRegu2" class="input-box" accept=".jpg,.jpeg,.png,.pdf">
          </div>
        </div>
      </div>

      <div class="two-col-section no-border">
        <div>
          <h3 class="block-title">5. Pembayaran Pendaftaran (${formatRupiah(item.price)})</h3>
          <div class="field-group">
            <label class="field-label">Metode Pembayaran <span class="req">*</span></label>
            <select id="paymentMethod" class="input-box">
              <option value="QRIS">QRIS MBI Big Fair 18</option>
              <option value="Transfer Bank">Transfer Bank</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Bukti Pembayaran Pendaftaran <span class="req">*</span></label>
            <input type="file" id="gcPaymentProof" class="input-box" accept=".jpg,.jpeg,.png,.pdf" required>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <a href="daftar.html" class="btn btn-outline">Batal</a>
        <button type="submit" class="btn btn-dark">Kirim Pendaftaran Galang Ceria</button>
      </div>
    `;


formEl.addEventListener('submit', async e => {
e.preventDefault();
const fd = new FormData();
fd.append('category', 'event');
fd.append('itemId', 'e1');
fd.append('itemName', 'GALANG CERIA');
fd.append('itemType', 'kelompok');
fd.append('price', item.price);
fd.append('gcPangkalan', document.getElementById('gcPangkalan').value.trim());
fd.append('gcAlamat', document.getElementById('gcAlamat').value.trim());
fd.append('gcGudep', document.getElementById('gcGudep').value.trim());
fd.append('whatsapp', document.getElementById('whatsapp').value.trim());
fd.append('gcRegu1', document.getElementById('gcRegu1').value.trim());
fd.append('gcRegu2', document.getElementById('gcRegu2').value.trim());
fd.append('gcPembina', document.getElementById('gcPembina').value.trim());
fd.append('gcOfficial', document.getElementById('gcOfficial').value.trim());
fd.append('paymentMethod', document.getElementById('paymentMethod').value);
const fileMap = [
['gcAnggotaRegu1File', 'gcAnggotaRegu1File'],
['gcBiodataRegu1File', 'gcBiodataRegu1File'],
['gcAnggotaRegu2File', 'gcAnggotaRegu2File'],
['gcBiodataRegu2File', 'gcBiodataRegu2File'],
['gcBiodataPembinaFile', 'gcBiodataPembinaFile'],
['gcSuratOfficialFile', 'gcSuratOfficialFile'],
['gcFollowProof', 'gcFollowProof'],
['gcStoryProof', 'gcStoryProof'],
['gcTwibbonRegu1', 'gcTwibbonRegu1'],
['gcTwibbonRegu2', 'gcTwibbonRegu2'],
['gcPaymentProof', 'paymentProof']
];
fileMap.forEach(([inputId, fieldName]) => {
const inp = document.getElementById(inputId);
if (inp && inp.files && inp.files[0]) {
fd.append(fieldName, inp.files[0]);
}
});
const res = await fetch('/api/register', { method: 'POST', body: fd });
const data = await res.json();
if (data.success) {
window.location.href = `dashboard.html?reg=${encodeURIComponent(data.regId)}`;
} else {
alert(data.message || 'Gagal mengirim pendaftaran Galang Ceria.');
}
});
return;
}
// MODE STANDAR UNTUK 10 LOMBA & SUB-EVENT LAINNYA
if (item.type === 'kelompok') {
document.getElementById('teamSection').classList.remove('hidden');
['teamName', 'member2', 'member3'].forEach(id => {
document.getElementById(id).required = true;
});
}
const emailInfoEl = document.getElementById('registeredAccountEmail');
if (emailInfoEl) emailInfoEl.textContent = `Terhubung dengan akun: ${accountEmail}`;
const saved = getAccountProfile();
if (saved?.whatsapp) document.getElementById('whatsapp').value = saved.whatsapp;
if (saved?.institution) document.getElementById('institution').value = saved.institution;
const savedDomicile = [saved?.city, saved?.province].filter(Boolean).join(', ');
if (savedDomicile) document.getElementById('domicile').value = savedDomicile;
document.getElementById('paymentMethod').addEventListener('change', e => {
const isQris = e.target.value === 'QRIS';
document.getElementById('qrisBox').classList.toggle('hidden', !isQris);
document.getElementById('bankBox').classList.toggle('hidden', isQris);
});
formEl.addEventListener('submit', async e => {
e.preventDefault();
const fileInputs = formEl.querySelectorAll('input[type="file"]');
const formData = new FormData();
formData.append('category', category);
formData.append('itemId', item.id);
formData.append('itemName', item.name);
formData.append('itemType', item.type);
formData.append('price', item.price);
formData.append('teamName', document.getElementById('teamName')?.value.trim() || '');
formData.append('member2', document.getElementById('member2')?.value.trim() || '');
formData.append('member3', document.getElementById('member3')?.value.trim() || '');
formData.append('fullName', document.getElementById('fullName').value.trim());
formData.append('birthDate', document.getElementById('birthDate').value);
formData.append('domicile', document.getElementById('domicile').value.trim());
formData.append('institution', document.getElementById('institution').value.trim());
formData.append('whatsapp', document.getElementById('whatsapp').value.trim());
formData.append('paymentMethod', document.getElementById('paymentMethod').value);
const fileKeys = ['twibbonProof', 'storyProof', 'followProof', 'paymentProof'];
fileInputs.forEach((input, idx) => {
if (input.files && input.files[0]) {
formData.append(fileKeys[idx], input.files[0]);
}
});
const res = await fetch('/api/register', { method: 'POST', body: formData });
const data = await res.json();
if (data.success) {
window.location.href = `dashboard.html?reg=${encodeURIComponent(data.regId)}`;
} else {
alert(data.message || 'Gagal menyimpan pendaftaran.');
}
});
}

async function initCollectiveRegistrationPage() {
  if (!(await requireServerSession())) return;
  const form = document.getElementById('collectiveRegistrationForm');
  const error = document.getElementById('collectiveRegisterError');
  const submit = document.getElementById('collectiveRegisterSubmit');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    error.classList.add('hidden');
    submit.disabled = true;
    submit.textContent = 'Mengirim...';

    try {
      const response = await fetch('/api/register-collective', {
        method: 'POST',
        body: new FormData(form)
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal mengirim pendaftaran kolektif.');
      }
      window.location.href = `dashboard.html?reg=${encodeURIComponent(data.regId)}`;
    } catch (requestError) {
      error.textContent = requestError.message || 'Gagal mengirim pendaftaran kolektif.';
      error.classList.remove('hidden');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Kirim Pendaftaran Kolektif';
    }
  });
}

async function initDashboardPage() {
if (!(await requireServerSession())) return;
syncTopbarProfile();
const regs = getRegistrations();
const params = new URLSearchParams(window.location.search);
let activeId = regs.length > 0 ? (params.get('reg') || regs[0].regId) : '';
const today = new Date();
let calYear = today.getFullYear();
let calMonth = today.getMonth();
const renderPage = () => {
document.getElementById('sidebarContainer').innerHTML = renderForestSidebar('overview', activeId);
    if (regs.length === 0) {
      document.getElementById('nearestSubtitle').textContent = 'Belum ada cabang lomba atau sub-event yang didaftarkan.';
      document.getElementById('activityList').innerHTML = `
        <div class="doc-card" style="text-align: center; padding: 28px 20px;">
          <h4 style="font-size: 1rem; margin-bottom: 6px;">Belum Ada Pendaftaran Aktif</h4>
          <p style="margin-bottom: 16px;">Pilih jenis pendaftaran yang sesuai untuk melihat cabang lomba.</p>
          <div class="overview-registration-actions" style="justify-content: center;">
            <a href="daftar.html#competitions" class="btn btn-dark">Daftar Lomba Single</a>
            <a href="collective.html" class="btn btn-outline">Daftar Lomba Kolektif</a>
          </div>
        </div>
      `;
      document.getElementById('activityDetailPanel').innerHTML = '';
      return;
    }

document.getElementById('activityList').innerHTML = regs.map(reg => `
  <button type="button" class="activity-select-card ${reg.regId === activeId ? 'active' : ''}" data-reg="${escapeText(reg.regId)}">
    <div class="logo-slot activity-logo" style="border-style: solid;">${logoMarkup(reg)}</div>
    <div class="activity-select-info">
      <span class="activity-name">${escapeText(reg.itemName)}</span>
      <span class="activity-meta">${escapeText(reg.category === 'collective' ? 'Banyak tim • Kolektif' : reg.itemType === 'kelompok' ? `${reg.groupLabel}: ${reg.teamName}` : 'Single / Individu')} • ${escapeText(reg.leader.institution)}</span>
    </div>
    <span class="badge-status ${reg.status === 'Verified' ? 'badge-approved' : 'badge-pending'} activity-status">${escapeText(reg.status)}</span>
  </button>
`).join('');
document.querySelectorAll('.activity-select-card').forEach(btn => {
btn.addEventListener('click', () => {
activeId = btn.dataset.reg;
renderPage();
});
});
const current = regs.find(r => r.regId === activeId) || regs[0];
const deadline = new Date(current.deadline);
const dateStr = Number.isNaN(deadline.getTime())
? 'Belum tersedia'
: deadline.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const leader = current.leader || {};
const members = Array.isArray(current.members) ? current.members : [];
const waLink = escapeText(current.waLink || 'https://whatsapp.com');
const teamHtml = current.category === 'collective'
? '<div><strong>Jumlah tim:</strong> Tertera di spreadsheet kolektif</div>'
: current.category === 'event' && current.itemId === 'e1'
? `<div><strong>Nama Regu 1:</strong> ${escapeText(current.teamName)}</div>${current.extra?.regu2 ? `<div><strong>Nama Regu 2:</strong> ${escapeText(current.extra.regu2)}</div>` : ''}`
: current.itemType === 'kelompok'
  ? `<div><strong>Nama ${escapeText(current.groupLabel)}:</strong> ${escapeText(current.teamName)} ${members.length ? `— Anggota: ${escapeText(members.join(', '))}` : ''}</div>`
  : '';
const paymentSummary = current.category === 'collective'
  ? `Bukti pembayaran kolektif (${escapeText(current.status || 'Pending')})`
  : `Biaya Pendaftaran: ${formatRupiah(current.price)} (${escapeText(current.status || 'Pending')})`;
document.getElementById('nearestSubtitle').textContent = `Cabang aktif: ${current.itemName}`;
document.getElementById('cdTaskName').textContent = current.taskTitle;
document.getElementById('activityDetailPanel').innerHTML = `
  <h3 class="activity-detail-title">${escapeText(current.itemName)}</h3>
  <div class="activity-detail-card">
    <div><strong>Peserta / Ketua:</strong> ${escapeText(leader.fullName)} (${escapeText(leader.email)})</div>
    ${teamHtml}
    <div class="activity-payment">${paymentSummary}</div>
  </div>
  <div class="activity-deadline-card">
    <div><strong>📌 ${escapeText(current.taskTitle)}</strong><br><span class="activity-deadline-date">Batas waktu: ${dateStr} WIB</span></div>
    <span class="badge-status ${current.status === 'Verified' ? 'badge-approved' : 'badge-pending'}">${escapeText(current.status || 'Pending')}</span>
  </div>
  <div class="community-card">
    <h3>Community</h3>
    <p>Join the official group for announcements and updates.</p>
    <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn btn-dark">Gabung WhatsApp Group ↗</a>
  </div>
`;
const diff = Number.isNaN(deadline.getTime()) ? 0 : Math.max(0, deadline.getTime() - Date.now());
document.getElementById('cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
document.getElementById('cdHours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
document.getElementById('cdMinutes').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
};
const renderCal = () => {
const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
document.getElementById('calMonthTitle').textContent = `${months[calMonth]} ${calYear}`;
const firstDay = new Date(calYear, calMonth, 1).getDay();
const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
let html = days.map(d => `<div class="cal-day-name">${d}</div>`).join('');
for (let i = 0; i < firstDay; i++) html += '<span class="cal-date-empty" aria-hidden="true"></span>';
for (let d = 1; d <= totalDays; d++) {
const matched = regs.filter(r => {
const dt = new Date(r.deadline);
return dt.getFullYear() === calYear && dt.getMonth() === calMonth && dt.getDate() === d;
});
const label = matched.map(m => `${m.itemName}: ${m.taskTitle}`).join(' | ');
const isToday = today.getFullYear() === calYear && today.getMonth() === calMonth && today.getDate() === d;
html += `<button type="button" class="cal-date ${isToday ? 'today' : ''} ${matched.length ? 'event-mark' : ''}" data-info="${escapeText(label)}" aria-label="${d} ${months[calMonth]} ${calYear}${label ? `, ${escapeText(label)}` : ''}">${d}</button>`;
}
const grid = document.getElementById('calendarGrid');
grid.innerHTML = html;
grid.querySelectorAll('.cal-date').forEach(btn => {
btn.addEventListener('click', () => {
document.getElementById('calNote').textContent = btn.dataset.info || 'Tidak ada jadwal deadline pada tanggal ini.';
});
});
};
document.getElementById('prevMonthBtn').addEventListener('click', () => {
calMonth = calMonth === 0 ? 11 : calMonth - 1;
if (calMonth === 11) calYear--;
renderCal();
});
document.getElementById('nextMonthBtn').addEventListener('click', () => {
calMonth = calMonth === 11 ? 0 : calMonth + 1;
if (calMonth === 0) calYear++;
renderCal();
});
renderPage();
renderCal();
}

async function initProfilePage() {
if (!(await requireServerSession())) return;
syncTopbarProfile();
document.getElementById('sidebarContainer').innerHTML = renderForestSidebar('profile', '');
const profile = getAccountProfile() || {};
document.getElementById('profWa').value = profile.whatsapp || '';
document.getElementById('profInstitution').value = profile.institution || '';
document.getElementById('profEmail').value = getAccountEmail();
const provinceInput = document.getElementById('profProvince');
const cityInput = document.getElementById('profCity');
provinceInput.value = profile.province || '';
cityInput.value = profile.city || '';
const passInput = document.getElementById('profPass');
passInput.value = '';
passInput.placeholder = 'Kosongkan jika tidak ingin mengganti password';
document.getElementById('togglePassBtn').addEventListener('click', () => {
passInput.type = passInput.type === 'password' ? 'text' : 'password';
});
document.getElementById('profileForm').addEventListener('submit', async e => {
e.preventDefault();
if (!provinceInput.value.trim() || !cityInput.value.trim()) {
  alert('Isi provinsi dan kota/kabupaten sebelum menyimpan profil.');
  return;
}
const formData = new FormData();
formData.append('whatsapp', document.getElementById('profWa').value.trim());
formData.append('email', document.getElementById('profEmail').value.trim());
formData.append('institution', document.getElementById('profInstitution').value.trim());
formData.append('province', provinceInput.value.trim());
formData.append('city', cityInput.value.trim());
formData.append('password', passInput.value);
const res = await fetch('/api/profile', { method: 'POST', body: formData });
const data = await res.json();
if (data.success) {
APP_STATE.profile.email = document.getElementById('profEmail').value.trim();
APP_STATE.profile.whatsapp = document.getElementById('profWa').value.trim();
APP_STATE.profile.institution = document.getElementById('profInstitution').value.trim();
APP_STATE.profile.province = provinceInput.value.trim();
APP_STATE.profile.city = cityInput.value.trim();
showForestAlert('Profil Diperbarui', 'Informasi kontak, sekolah, wilayah, dan keamanan akun berhasil disimpan.', () => {
syncTopbarProfile();
document.getElementById('sidebarContainer').innerHTML = renderForestSidebar('profile', '');
});
} else {
alert(data.message || 'Gagal memperbarui profil.');
}
});
}
/* ==========================================================================
6. INTERAKTIVITAS MOBILE DRAWER (HP)
========================================================================== */
function initMobileDrawer() {
const topbar = document.querySelector('.topbar');
const sidebar = document.getElementById('sidebarContainer');
if (!topbar || !sidebar || document.getElementById('mobileMenuToggle')) return;
const btn = document.createElement('button');
btn.type = 'button';
btn.id = 'mobileMenuToggle';
btn.className = 'mobile-menu-btn';
btn.setAttribute('aria-label', 'Buka Menu');
btn.textContent = '☰';
const leftWrap = document.createElement('div');
leftWrap.style.display = 'flex';
leftWrap.style.alignItems = 'center';
leftWrap.style.gap = '10px';
const brand = topbar.querySelector('.brand');
if (brand) {
topbar.insertBefore(leftWrap, brand);
leftWrap.appendChild(btn);
leftWrap.appendChild(brand);
}
const backdrop = document.createElement('div');
backdrop.className = 'sidebar-backdrop';
document.body.appendChild(backdrop);
const closeDrawer = () => {
sidebar.classList.remove('mobile-open');
backdrop.classList.remove('open');
};
btn.addEventListener('click', () => {
const isOpen = sidebar.classList.toggle('mobile-open');
backdrop.classList.toggle('open', isOpen);
});
backdrop.addEventListener('click', closeDrawer);
sidebar.addEventListener('click', e => {
if (e.target.closest('a')) closeDrawer();
});
}
