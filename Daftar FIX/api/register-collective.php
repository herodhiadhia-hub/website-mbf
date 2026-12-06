<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false, 'message' => 'Metode permintaan tidak didukung.']);
}
$userId = requireLogin();

try {
    $spreadsheet = saveFileWithExtensions('collectiveExcelFile', ['.xls', '.xlsx', '.csv']);
    $payment = saveFileWithExtensions('paymentProof', ['.jpg', '.jpeg', '.png', '.pdf']);
} catch (Throwable $error) {
    writeJSON(400, ['success' => false, 'message' => $error->getMessage()]);
}
if ($spreadsheet === '') {
    writeJSON(400, ['success' => false, 'message' => 'Spreadsheet kolektif wajib diunggah.']);
}
if ($payment === '') {
    writeJSON(400, ['success' => false, 'message' => 'Bukti pembayaran kolektif wajib diunggah.']);
}

$statement = $pdo->prepare("SELECT u.email, COALESCE(u.whatsapp,'') AS whatsapp,
    COALESCE(p.institution,'') AS institution
    FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id WHERE u.id = ?");
$statement->execute([$userId]);
$account = $statement->fetch();
if (!$account) {
    writeJSON(500, ['success' => false, 'message' => 'Gagal memuat data akun.']);
}

$extraJSON = json_encode(
    ['collectiveExcelFile' => $spreadsheet, 'paymentProof' => $payment],
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
);
$registrationId = newRegistrationId();
$sql = "INSERT INTO registrations
    (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, member2, member3,
    full_name, birth_date, domicile, institution, whatsapp, twibbon_file, story_file, follow_file,
    payment_method, payment_file, extra_json, status)
    VALUES (?, ?, 'collective', 'collective', 'Pendaftaran Kolektif', 'kelompok', 0,
    'Banyak Tim', '', '', ?, NULL, '', ?, ?, '', '', '', 'Pembayaran Kolektif', ?, ?, 'Pending')";
$statement = $pdo->prepare($sql);
$statement->execute([
    $registrationId,
    $userId,
    $account['email'],
    $account['institution'],
    $account['whatsapp'],
    $payment,
    $extraJSON,
]);

writeJSON(201, ['success' => true, 'regId' => $registrationId]);