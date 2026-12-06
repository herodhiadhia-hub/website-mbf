function adminEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function adminRequest(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (response.status === 401) {
    window.location.href = 'login.html';
    throw new Error('Silakan login kembali.');
  }
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Permintaan admin gagal.');
  }
  return data;
}

function renderAdminRegistrations(registrations) {
  const body = document.getElementById('adminRegistrationRows');
  if (!registrations.length) {
    body.innerHTML = '<tr><td colspan="5">Belum ada pendaftaran.</td></tr>';
    return;
  }
  body.innerHTML = registrations.map(item => {
    const files = item.files.length
      ? item.files.map(name => `<a href="/api/admin/files?name=${encodeURIComponent(name)}" target="_blank" rel="noopener">${adminEscape(name)}</a>`).join('<br>')
      : 'Tidak ada berkas';
    return `<tr>
      <td><strong>${adminEscape(item.item_name)}</strong><br><small>${adminEscape(item.reg_id)} · ${adminEscape(item.category)}</small></td>
      <td>${adminEscape(item.email)}<br>${adminEscape(item.team_name || item.item_type)}</td>
      <td>${adminEscape(item.payment_method)}<br>${item.price > 0 ? `Rp ${Number(item.price).toLocaleString('id-ID')}` : 'Nominal sesuai spreadsheet'}</td>
      <td class="admin-file-list">${files}</td>
      <td>
        <form class="admin-status-form" data-reg-id="${adminEscape(item.reg_id)}">
          <select name="status" class="input-box" aria-label="Status ${adminEscape(item.reg_id)}">
            <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Verified" ${item.status === 'Verified' ? 'selected' : ''}>Verified</option>
          </select>
          <button type="submit" class="btn btn-dark">Simpan</button>
        </form>
      </td>
    </tr>`;
  }).join('');
}

function renderAdminAccounts(accounts) {
  const body = document.getElementById('adminAccountRows');
  if (!accounts.length) {
    body.innerHTML = '<tr><td colspan="6">Belum ada akun peserta.</td></tr>';
    return;
  }
  body.innerHTML = accounts.map(account => `<tr>
    <td colspan="6">
      <form class="admin-account-form" data-account-id="${account.id}">
        <input type="email" name="email" class="input-box" value="${adminEscape(account.email)}" required aria-label="Email">
        <input type="tel" name="whatsapp" class="input-box" value="${adminEscape(account.whatsapp)}" required aria-label="WhatsApp">
        <input type="text" name="institution" class="input-box" value="${adminEscape(account.institution)}" required aria-label="Institusi">
        <input type="text" name="province" class="input-box" value="${adminEscape(account.province)}" required aria-label="Provinsi">
        <input type="text" name="city" class="input-box" value="${adminEscape(account.city)}" required aria-label="Kota atau kabupaten">
        <div>
          <button type="submit" class="btn btn-dark">Simpan</button>
          <span class="admin-account-message" role="status"></span>
        </div>
      </form>
    </td>
  </tr>`).join('');
}

async function loadAdminPanel() {
  const status = document.getElementById('adminStatus');
  try {
    const [registrationData, accountData] = await Promise.all([
      adminRequest('/api/admin/registrations'),
      adminRequest('/api/admin/accounts')
    ]);
    renderAdminRegistrations(registrationData.registrations || []);
    renderAdminAccounts(accountData.accounts || []);
    status.textContent = 'Data admin berhasil dimuat.';
    status.classList.remove('admin-status-error');
  } catch (error) {
    status.textContent = error.message || 'Gagal memuat panel admin.';
    status.classList.add('admin-status-error');
  }
}

document.addEventListener('submit', async event => {
  const statusForm = event.target.closest('.admin-status-form');
  const accountForm = event.target.closest('.admin-account-form');
  if (!statusForm && !accountForm) return;
  event.preventDefault();

  const submit = event.target.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    if (statusForm) {
      await adminRequest('/api/admin/registration-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reg_id: statusForm.dataset.regId,
          status: new FormData(statusForm).get('status')
        })
      });
      document.getElementById('adminStatus').textContent = 'Status pendaftaran berhasil diperbarui.';
    } else {
      const values = Object.fromEntries(new FormData(accountForm).entries());
      values.id = Number(accountForm.dataset.accountId);
      await adminRequest('/api/admin/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      accountForm.querySelector('.admin-account-message').textContent = 'Tersimpan.';
    }
  } catch (error) {
    if (accountForm) {
      accountForm.querySelector('.admin-account-message').textContent = error.message || 'Gagal menyimpan.';
    } else {
      document.getElementById('adminStatus').textContent = error.message || 'Gagal memperbarui status.';
      document.getElementById('adminStatus').classList.add('admin-status-error');
    }
  } finally {
    submit.disabled = false;
  }
});

loadAdminPanel();
