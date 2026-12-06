<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}
if (GOOGLE_CLIENT_ID === '') {
    writeJSON(503, ['success' => false, 'message' => 'Login Google belum dikonfigurasi. Admin perlu mengatur GOOGLE_CLIENT_ID.']);
}

$idToken = (string) ($_POST['credential'] ?? '');
if ($idToken === '' || strlen($idToken) > 8192) {
    writeJSON(401, ['success' => false, 'message' => 'Kredensial Google tidak valid.']);
}

$verificationUrl = 'https://oauth2.googleapis.com/tokeninfo?id_token=' . rawurlencode($idToken);
$context = stream_context_create(['http' => ['timeout' => 5, 'ignore_errors' => true]]);
$response = @file_get_contents($verificationUrl, false, $context);
$claims = is_string($response) ? json_decode($response, true) : null;
$issuerValid = is_array($claims) && in_array($claims['iss'] ?? '', ['https://accounts.google.com', 'accounts.google.com'], true);
$audienceValid = is_array($claims) && ($claims['aud'] ?? '') === GOOGLE_CLIENT_ID;
$expiryValid = is_array($claims) && (int) ($claims['exp'] ?? 0) > time();
$emailVerified = is_array($claims) && in_array($claims['email_verified'] ?? false, [true, 'true', 1, '1'], true);
$email = is_array($claims) ? strtolower(trim((string) ($claims['email'] ?? ''))) : '';

if (!$issuerValid || !$audienceValid || !$expiryValid || !$emailVerified || !validEmail($email)) {
    writeJSON(401, ['success' => false, 'message' => 'Kredensial Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.']);
}

$statement = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$statement->execute([$email]);
$userId = $statement->fetchColumn();
if ($userId === false) {
    writeJSON(401, ['success' => false, 'message' => 'Akun Google belum terdaftar. Silakan buat akun terlebih dahulu.']);
}

startLoginSession((int) $userId);
writeJSON(200, ['success' => true, 'email' => $email]);