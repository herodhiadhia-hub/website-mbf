<?php
require_once dirname(__DIR__) . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}
requireAdmin($pdo);

$input = readJSON();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$email = strtolower(trim((string) ($input['email'] ?? '')));
$whatsapp = trim((string) ($input['whatsapp'] ?? ''));
$institution = trim((string) ($input['institution'] ?? ''));
$province = trim((string) ($input['province'] ?? ''));
$city = trim((string) ($input['city'] ?? ''));
if (!$id || !validEmail($email) || $whatsapp === '' || strlen($whatsapp) > 50 ||
    $institution === '' || strlen($institution) > 255 || $province === '' || strlen($province) > 120 ||
    $city === '' || strlen($city) > 120) {
    writeJSON(400, ['success' => false, 'message' => 'Lengkapi email, nomor WhatsApp, institusi, provinsi, dan kota dengan benar.']);
}

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT role FROM users WHERE id = ? FOR UPDATE');
    $statement->execute([$id]);
    $role = $statement->fetchColumn();
    if ($role === false) {
        $pdo->rollBack();
        writeJSON(404, ['success' => false, 'message' => 'Akun peserta tidak ditemukan.']);
    }
    if ($role !== 'user') {
        $pdo->rollBack();
        writeJSON(403, ['success' => false, 'message' => 'Akun admin tidak dapat diubah dari pengelolaan peserta.']);
    }
    $pdo->prepare('UPDATE users SET email = ?, whatsapp = ? WHERE id = ?')->execute([$email, $whatsapp, $id]);
    $pdo->prepare("INSERT INTO user_profiles (user_id, institution, province, city) VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE institution = VALUES(institution), province = VALUES(province), city = VALUES(city)")
        ->execute([$id, $institution, $province, $city]);
    $pdo->commit();
} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal memperbarui akun peserta: ' . $error->getMessage());
    writeJSON(409, ['success' => false, 'message' => 'Email sudah digunakan atau akun gagal diperbarui.']);
}

writeJSON(200, ['success' => true]);
