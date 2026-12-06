window.addEventListener('DOMContentLoaded', function () {
  var authForm = document.getElementById('authGateForm');
  var errEl = document.getElementById('authErrorMsg');

  if (authForm) {
    authForm.onsubmit = async function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('hidden');

      var formData = new FormData(authForm);
      try {
        var res = await fetch('/api/auth', { method: 'POST', body: formData });
        var data = await res.json();
        if (data.success) {
          window.location.href = data.role === 'admin' ? 'admin.html' : 'dashboard.html';
        } else if (errEl) {
          errEl.textContent = data.message || 'Gagal login.';
          errEl.classList.remove('hidden');
        }
      } catch (err) {
        if (errEl) {
          errEl.textContent = 'Gagal terhubung ke server: ' + err.message;
          errEl.classList.remove('hidden');
        }
      }
      return false;
    };
  }

  var accountRegisterModal = document.getElementById('accountRegisterModal');
  var accountRegisterForm = document.getElementById('accountRegisterForm');
  var accountRegisterError = document.getElementById('accountRegisterError');
  var accountRegisterSubmit = document.getElementById('accountRegisterSubmit');
  var accountRegisterProvince = document.getElementById('accountRegisterProvince');
  var accountRegisterCity = document.getElementById('accountRegisterCity');

  var openAccountRegisterBtn = document.getElementById('openAccountRegisterBtn');
  if (openAccountRegisterBtn && accountRegisterModal && accountRegisterForm) {
    openAccountRegisterBtn.onclick = function () {
      accountRegisterModal.classList.remove('hidden');
      accountRegisterError.classList.add('hidden');
    };

    document.querySelectorAll('.close-account-register-btn').forEach(function (btn) {
      btn.onclick = function () {
        accountRegisterForm.reset();
        accountRegisterError.classList.add('hidden');
        accountRegisterModal.classList.add('hidden');
      };
    });

    accountRegisterForm.onsubmit = async function (event) {
      event.preventDefault();
      accountRegisterError.classList.add('hidden');
      if (!accountRegisterProvince.value.trim() || !accountRegisterCity.value.trim()) {
        accountRegisterError.textContent = 'Isi provinsi dan kota/kabupaten terlebih dahulu.';
        accountRegisterError.classList.remove('hidden');
        return false;
      }

      var password = document.getElementById('accountRegisterPassword').value;
      var confirmPassword = document.getElementById('accountRegisterConfirmPassword').value;
      if (password !== confirmPassword) {
        accountRegisterError.textContent = 'Password dan konfirmasi password tidak sama.';
        accountRegisterError.classList.remove('hidden');
        return false;
      }

      var formData = new FormData(accountRegisterForm);
      accountRegisterSubmit.disabled = true;
      accountRegisterSubmit.textContent = 'Mendaftar...';
      try {
        var response = await fetch('/api/register-account', { method: 'POST', body: formData });
        var data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Gagal membuat akun.');
        }
        window.location.href = 'dashboard.html';
      } catch (error) {
        accountRegisterError.textContent = error.message || 'Gagal membuat akun.';
        accountRegisterError.classList.remove('hidden');
      } finally {
        accountRegisterSubmit.disabled = false;
        accountRegisterSubmit.textContent = 'Daftar Akun';
      }
      return false;
    };
  }

  var forgotModal = document.getElementById('forgotModal');
  var sendOtpForm = document.getElementById('sendOtpForm');
  var resetPassForm = document.getElementById('resetPassForm');
  var forgotStatus = document.getElementById('forgotStatusMsg');
  var resetErr = document.getElementById('resetErrMsg');
  var targetResetEmail = '';

  var openForgotBtn = document.getElementById('openForgotModalBtn');
  if (openForgotBtn && forgotModal) {
    openForgotBtn.onclick = function () {
      sendOtpForm.classList.remove('hidden');
      resetPassForm.classList.add('hidden');
      forgotStatus.classList.add('hidden');
      resetErr.classList.add('hidden');
      forgotModal.classList.remove('hidden');
    };
  }

  document.querySelectorAll('.close-forgot-btn').forEach(function (btn) {
    btn.onclick = function () {
      forgotModal.classList.add('hidden');
    };
  });

  if (sendOtpForm) {
    sendOtpForm.onsubmit = async function (e) {
      e.preventDefault();
      forgotStatus.classList.add('hidden');
      targetResetEmail = document.getElementById('forgotEmailInput').value.trim();

      var formData = new FormData();
      formData.append('email', targetResetEmail);

      var res = await fetch('/api/forgot-password', { method: 'POST', body: formData });
      var data = await res.json();

      if (data.success) {
        sendOtpForm.classList.add('hidden');
        resetPassForm.classList.remove('hidden');
        document.getElementById('otpSentNotice').textContent = data.message;
      } else {
        forgotStatus.textContent = data.message || 'Gagal mengirim kode.';
        forgotStatus.classList.remove('hidden');
      }
      return false;
    };
  }

  if (resetPassForm) {
    resetPassForm.onsubmit = async function (e) {
      e.preventDefault();
      resetErr.classList.add('hidden');

      var formData = new FormData();
      formData.append('email', targetResetEmail);
      formData.append('code', document.getElementById('otpCodeInput').value.trim());
      formData.append('newPassword', document.getElementById('newPasswordInput').value);

      var res = await fetch('/api/reset-password', { method: 'POST', body: formData });
      var data = await res.json();

      if (data.success) {
        alert(data.message);
        forgotModal.classList.add('hidden');
        document.getElementById('gateEmail').value = targetResetEmail;
      } else {
        resetErr.textContent = data.message || 'Gagal mengganti password.';
        resetErr.classList.remove('hidden');
      }
      return false;
    };
  }
});
