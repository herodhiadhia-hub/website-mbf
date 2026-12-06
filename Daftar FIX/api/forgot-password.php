<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$statement = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$statement->execute([$email]);
if ($statement->fetchColumn() === false) {
    writeJSON(404, ['success' => false, 'message' => 'Email tidak ditemukan. Pastikan email sudah pernah terdaftar.']);
}

$code = (string) random_int(100000, 999999);
$from = SMTP_USER !== '' ? SMTP_USER : 'noreply@' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
$subject = 'Kode Reset Password MBI Big Fair 18';
$body = "Kode verifikasi penggantian password akun MBF 18 Anda adalah: {$code}\r\nKode berlaku selama 10 menit.\r\n";
$headers = "From: {$from}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
if (!@mail($email, $subject, $body, $headers)) {
    writeJSON(502, ['success' => false, 'message' => 'Email berisi kode verifikasi gagal dikirim. Silakan coba lagi atau hubungi admin.']);
}

$statement = $pdo->prepare("INSERT INTO password_reset_otps (email, code_hash, expires_at)
    VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))
    ON DUPLICATE KEY UPDATE code_hash = VALUES(code_hash), expires_at = VALUES(expires_at)");
$statement->execute([$email, password_hash($code, PASSWORD_DEFAULT)]);
writeJSON(200, ['success' => true, 'message' => 'Kode verifikasi 6 digit telah dikirim ke email ' . $email]);