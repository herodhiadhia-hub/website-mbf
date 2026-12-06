<?php
require_once dirname(__DIR__) . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}
requireAdmin($pdo);

$input = readJSON();
$regId = (string) ($input['reg_id'] ?? '');
$status = (string) ($input['status'] ?? '');
if ($regId === '' || !in_array($status, ['Pending', 'Verified'], true)) {
    writeJSON(400, ['success' => false, 'message' => 'Pilih status pendaftaran yang valid.']);
}

$statement = $pdo->prepare('UPDATE registrations SET status = ? WHERE reg_id = ?');
$statement->execute([$status, $regId]);
if ($statement->rowCount() === 0) {
    $check = $pdo->prepare('SELECT 1 FROM registrations WHERE reg_id = ?');
    $check->execute([$regId]);
    if (!$check->fetchColumn()) {
        writeJSON(404, ['success' => false, 'message' => 'Pendaftaran tidak ditemukan.']);
    }
}
writeJSON(200, ['success' => true]);