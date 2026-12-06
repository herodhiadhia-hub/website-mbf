<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    writeJSON(405, ['success' => false]);
}

requireAdmin($pdo);

try {
    $statement = db()->query(
        "SELECT u.id, u.email, COALESCE(u.whatsapp, '') AS whatsapp,
                COALESCE(p.institution, '') AS institution,
                COALESCE(p.province, '') AS province,
                COALESCE(p.city, '') AS city
         FROM users u
         LEFT JOIN user_profiles p ON p.user_id = u.id
         WHERE u.role = 'user'
         ORDER BY u.email"
    );
    $accounts = $statement->fetchAll();
    foreach ($accounts as &$account) {
        $account['id'] = (int) $account['id'];
    }
    unset($account);
    writeJSON(200, ['success' => true, 'accounts' => $accounts]);
} catch (PDOException $error) {
    error_log('Gagal memuat akun peserta untuk admin: ' . $error->getMessage());
    writeJSON(500, ['success' => false, 'message' => 'Gagal memuat akun peserta.']);
}