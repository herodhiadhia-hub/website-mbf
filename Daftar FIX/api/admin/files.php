<?php
require_once dirname(__DIR__) . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    writeJSON(405, ['success' => false]);
}
requireAdmin($pdo);

$name = (string) ($_GET['name'] ?? '');
if ($name === '' || !preg_match('/\A[A-Za-z0-9._-]+\z/', $name) ||
    $name === '.' || $name === '..' || basename($name) !== $name) {
    writeJSON(400, ['success' => false, 'message' => 'Nama berkas tidak valid.']);
}
$path = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . $name;
if (!is_file($path)) {
    http_response_code(404);
    exit;
}

header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="' . str_replace('"', '', $name) . '"');
header('X-Content-Type-Options: nosniff');
header('Content-Length: ' . filesize($path));
readfile($path);
exit;