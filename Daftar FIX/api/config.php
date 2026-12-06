<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

if (!defined('GOOGLE_CLIENT_ID')) {
    define('GOOGLE_CLIENT_ID', (string) (getenv('GOOGLE_CLIENT_ID') ?: ''));
}
if (!defined('SMTP_USER')) {
    define('SMTP_USER', (string) (getenv('SMTP_USER') ?: ''));
}

function writeJSON(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = 'localhost';
    $port = '3306';
    $name = 'u370576781_yantolah';
    $user = 'u370576781_elwowo';
    $password = getenv('DB_PASSWORD');
    if ($password === false) {
        $password = 'Mamad_2022';
    }

    $connection = new PDO(
        "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4",
        $user,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );

    $connection->exec("CREATE TABLE IF NOT EXISTS user_profiles (
        user_id INT NOT NULL PRIMARY KEY,
        institution VARCHAR(255) NOT NULL DEFAULT '',
        province_code VARCHAR(12) NOT NULL DEFAULT '',
        province VARCHAR(120) NOT NULL DEFAULT '',
        city VARCHAR(120) NOT NULL DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $roleColumn = $connection->query("SHOW COLUMNS FROM users LIKE 'role'")->fetch();
    if (!$roleColumn) {
        $connection->exec("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user'");
    }

    $connection->exec("CREATE TABLE IF NOT EXISTS password_reset_otps (
        email VARCHAR(254) NOT NULL PRIMARY KEY,
        code_hash VARCHAR(255) NOT NULL,
        expires_at DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    return $connection;
}

if (session_status() === PHP_SESSION_NONE) {
    session_name('mbf18_session');
    session_set_cookie_params([
        'lifetime' => 604800,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function getSessionUserId(): ?int
{
    $userId = filter_var($_SESSION['user_id'] ?? null, FILTER_VALIDATE_INT);
    return $userId !== false && $userId > 0 ? $userId : null;
}

function requireLogin(): int
{
    $userId = getSessionUserId();
    if ($userId === null) {
        writeJSON(401, ['success' => false, 'message' => 'Sesi login habis.']);
    }
    return $userId;
}

function requireAdmin(PDO $pdo): int
{
    $userId = getSessionUserId();
    if ($userId === null) {
        writeJSON(401, ['success' => false, 'message' => 'Silakan login kembali.']);
    }
    $statement = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $statement->execute([$userId]);
    $role = $statement->fetchColumn();
    if ($role === false) {
        writeJSON(401, ['success' => false, 'message' => 'Sesi login tidak valid.']);
    }
    if ($role !== 'admin') {
        writeJSON(403, ['success' => false, 'message' => 'Akses khusus admin.']);
    }
    return $userId;
}

function readJSON(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 1048576) {
        writeJSON(400, ['success' => false, 'message' => 'Data JSON tidak valid.']);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        writeJSON(400, ['success' => false, 'message' => 'Data JSON tidak valid.']);
    }
    return $data;
}

function validEmail(string $email): bool
{
    return strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function saveFileWithExtensions(string $fieldName, array $allowedExtensions): string
{
    if (!isset($_FILES[$fieldName]) || $_FILES[$fieldName]['error'] === UPLOAD_ERR_NO_FILE) {
        return '';
    }
    $file = $_FILES[$fieldName];
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        throw new RuntimeException("Berkas {$fieldName} gagal diunggah.");
    }
    $extension = '.' . strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, $allowedExtensions, true)) {
        throw new InvalidArgumentException("Format file {$fieldName} tidak didukung.");
    }

    $uploadDirectory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
    if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true) && !is_dir($uploadDirectory)) {
        throw new RuntimeException('Folder upload tidak dapat disiapkan.');
    }
    $filename = sprintf('%s_%d_%s%s', $fieldName, time(), bin2hex(random_bytes(4)), $extension);
    if (!move_uploaded_file($file['tmp_name'], $uploadDirectory . DIRECTORY_SEPARATOR . $filename)) {
        throw new RuntimeException("Berkas {$fieldName} gagal disimpan.");
    }
    return 'uploads/' . $filename;
}

function saveOptionalFile(string $fieldName): string
{
    return saveFileWithExtensions($fieldName, ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv']);
}

function newRegistrationId(): string
{
    return 'REG-' . (int) floor(microtime(true) * 1000);
}

function startLoginSession(int $userId): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
}

set_exception_handler(static function (Throwable $error): void {
    error_log('Kesalahan API Daftar FIX: ' . $error->getMessage());
    if (!headers_sent()) {
        writeJSON(500, ['success' => false, 'message' => 'Terjadi kesalahan server.']);
    }
});

try {
    $pdo = db();
} catch (PDOException $error) {
    error_log('Koneksi database API gagal: ' . $error->getMessage());
    writeJSON(500, ['success' => false, 'message' => 'Kesalahan koneksi database MySQL.']);
}
