<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$password = (string) ($_POST['password'] ?? '');
$confirmPassword = (string) ($_POST['confirmPassword'] ?? '');
$whatsapp = trim((string) ($_POST['whatsapp'] ?? ''));
$institution = trim((string) ($_POST['institution'] ?? ''));
$provinceCode = trim((string) ($_POST['provinceCode'] ?? ''));
$province = trim((string) ($_POST['province'] ?? ''));
$city = trim((string) ($_POST['city'] ?? ''));

if (!validEmail($email)) {
    writeJSON(400, ['success' => false, 'message' => 'Format email tidak valid.']);
}
if (strlen($password) < 6 || strlen($password) > 72) {
    writeJSON(400, ['success' => false, 'message' => 'Password harus terdiri dari 6 sampai 72 karakter.']);
}
if ($password !== $confirmPassword) {
    writeJSON(400, ['success' => false, 'message' => 'Password dan konfirmasi password tidak sama.']);
}
if ($whatsapp === '' || strlen($whatsapp) > 50 || $institution === '' || strlen($institution) > 255 ||
    strlen($provinceCode) > 12 || $province === '' || strlen($province) > 120 || $city === '' || strlen($city) > 120) {
    writeJSON(400, ['success' => false, 'message' => 'Lengkapi nomor HP, institusi, provinsi, dan kota/kabupaten dengan benar.']);
}

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare("INSERT INTO users (email, password, auth_provider, whatsapp) VALUES (?, ?, 'local', ?)");
    $statement->execute([$email, password_hash($password, PASSWORD_BCRYPT), $whatsapp]);
    $userId = (int) $pdo->lastInsertId();
    $pdo->prepare('INSERT INTO user_profiles (user_id, institution, province_code, province, city) VALUES (?, ?, ?, ?, ?)')
        ->execute([$userId, $institution, $provinceCode, $province, $city]);
    $pdo->commit();
} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal membuat akun: ' . $error->getMessage());
    if ($error->getCode() === '23000') {
        writeJSON(409, ['success' => false, 'message' => 'Email ini sudah terdaftar. Silakan login.']);
    }
    writeJSON(500, ['success' => false, 'message' => 'Gagal membuat akun.']);
}

startLoginSession($userId);
writeJSON(201, ['success' => true, 'email' => $email]);