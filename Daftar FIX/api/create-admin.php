<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/config.php';

$email = strtolower(trim((string) (getenv('ADMIN_EMAIL') ?: '')));
$password = (string) (getenv('ADMIN_PASSWORD') ?: '');
if (!validEmail($email)) {
    fwrite(STDERR, "ADMIN_EMAIL tidak valid.\n");
    exit(1);
}
if (strlen($password) < 6 || strlen($password) > 72) {
    fwrite(STDERR, "ADMIN_PASSWORD harus terdiri dari 6 sampai 72 karakter.\n");
    exit(1);
}

$statement = $pdo->prepare("INSERT INTO users (email, password, auth_provider, role)
    VALUES (?, ?, 'local', 'admin')
    ON DUPLICATE KEY UPDATE password = VALUES(password), auth_provider = 'local', role = 'admin'");
$statement->execute([$email, password_hash($password, PASSWORD_BCRYPT)]);
fwrite(STDOUT, "Akun admin {$email} berhasil disiapkan.\n");
