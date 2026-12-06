<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}
$userId = requireLogin();
$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$whatsapp = trim((string) ($_POST['whatsapp'] ?? ''));
$institution = trim((string) ($_POST['institution'] ?? ''));
$provinceCode = trim((string) ($_POST['provinceCode'] ?? ''));
$province = trim((string) ($_POST['province'] ?? ''));
$city = trim((string) ($_POST['city'] ?? ''));
$password = (string) ($_POST['password'] ?? '');

if (!validEmail($email)) {
    writeJSON(400, ['success' => false, 'message' => 'Format email tidak valid.']);
}
if ($whatsapp === '' || strlen($whatsapp) > 50 || $institution === '' || strlen($institution) > 255 ||
    strlen($provinceCode) > 12 || $province === '' || strlen($province) > 120 || $city === '' || strlen($city) > 120) {
    writeJSON(400, ['success' => false, 'message' => 'Nomor HP, institusi, provinsi, dan kota wajib diisi.']);
}
if ($password !== '' && (strlen($password) < 6 || strlen($password) > 72)) {
    writeJSON(400, ['success' => false, 'message' => 'Password baru harus terdiri dari 6 sampai 72 karakter.']);
}

try {
    $pdo->beginTransaction();
    if ($password !== '') {
        $pdo->prepare('UPDATE users SET email = ?, whatsapp = ?, password = ? WHERE id = ?')
            ->execute([$email, $whatsapp, password_hash($password, PASSWORD_BCRYPT), $userId]);
    } else {
        $pdo->prepare('UPDATE users SET email = ?, whatsapp = ? WHERE id = ?')
            ->execute([$email, $whatsapp, $userId]);
    }
    $pdo->prepare("INSERT INTO user_profiles (user_id, institution, province_code, province, city)
        VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE institution = VALUES(institution),
        province_code = VALUES(province_code), province = VALUES(province), city = VALUES(city)")
        ->execute([$userId, $institution, $provinceCode, $province, $city]);
    $pdo->commit();
} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal memperbarui profil pengguna: ' . $error->getMessage());
    writeJSON(400, ['success' => false, 'message' => 'Email sudah dipakai atau gagal disimpan.']);
}

writeJSON(200, ['success' => true]);