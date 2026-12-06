<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$code = trim((string) ($_POST['code'] ?? ''));
$newPassword = (string) ($_POST['newPassword'] ?? '');
if (strlen($newPassword) < 6 || strlen($newPassword) > 72) {
    writeJSON(400, ['success' => false, 'message' => 'Password baru harus terdiri dari 6 sampai 72 karakter.']);
}

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT code_hash FROM password_reset_otps WHERE email = ? AND expires_at > NOW() FOR UPDATE');
    $statement->execute([$email]);
    $hash = $statement->fetchColumn();
    if ($hash === false || !password_verify($code, (string) $hash)) {
        $pdo->rollBack();
        writeJSON(400, ['success' => false, 'message' => 'Kode verifikasi salah atau sudah kedaluwarsa.']);
    }
    $pdo->prepare('UPDATE users SET password = ? WHERE email = ?')
        ->execute([password_hash($newPassword, PASSWORD_BCRYPT), $email]);
    $pdo->prepare('DELETE FROM password_reset_otps WHERE email = ?')->execute([$email]);
    $pdo->commit();
} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal memperbarui password: ' . $error->getMessage());
    writeJSON(500, ['success' => false, 'message' => 'Gagal memperbarui password.']);
}

writeJSON(200, ['success' => true, 'message' => 'Password berhasil diganti! Silakan login kembali.']);