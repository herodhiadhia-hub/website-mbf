<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$password = (string) ($_POST['password'] ?? '');
if (!validEmail($email) || strlen($password) < 6) {
    writeJSON(400, ['success' => false, 'message' => 'Format email tidak valid atau password minimal 6 karakter.']);
}

$statement = $pdo->prepare('SELECT id, password, role FROM users WHERE email = ?');
$statement->execute([$email]);
$user = $statement->fetch();
if (!$user) {
    writeJSON(401, ['success' => false, 'message' => 'Akun belum terdaftar. Silakan buat akun terlebih dahulu.']);
}
if (!password_verify($password, (string) $user['password'])) {
    writeJSON(401, ['success' => false, 'message' => 'Password salah untuk email ini.']);
}

startLoginSession((int) $user['id']);
writeJSON(200, ['success' => true, 'email' => $email, 'role' => $user['role']]);