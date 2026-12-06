<?php
require_once dirname(__DIR__) . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    writeJSON(405, ['success' => false]);
}
requireAdmin($pdo);

function collectUploadPaths($value, array &$paths): void
{
    if (is_string($value) && str_starts_with($value, 'uploads/')) {
        $name = substr($value, strlen('uploads/'));
        if ($name !== '' && basename($name) === $name) {
            $paths[$name] = true;
        }
    } elseif (is_array($value)) {
        foreach ($value as $item) {
            collectUploadPaths($item, $paths);
        }
    }
}

$statement = $pdo->query("SELECT r.reg_id, u.email, r.category, r.item_name, r.item_type,
    COALESCE(r.team_name,'') AS team_name, r.price, COALESCE(r.payment_method,'') AS payment_method,
    COALESCE(r.payment_file,'') AS payment_file, COALESCE(r.twibbon_file,'') AS twibbon_file,
    COALESCE(r.story_file,'') AS story_file, COALESCE(r.follow_file,'') AS follow_file,
    COALESCE(r.extra_json,'{}') AS extra_json, r.status
    FROM registrations r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC");

$registrations = [];
while ($row = $statement->fetch()) {
    $files = [];
    collectUploadPaths([$row['payment_file'], $row['twibbon_file'], $row['story_file'], $row['follow_file']], $files);
    $extra = json_decode((string) $row['extra_json'], true);
    if (is_array($extra)) {
        collectUploadPaths($extra, $files);
    }
    $fileNames = array_keys($files);
    sort($fileNames, SORT_STRING);
    $registrations[] = [
        'reg_id' => $row['reg_id'],
        'email' => $row['email'],
        'category' => $row['category'],
        'item_name' => $row['item_name'],
        'item_type' => $row['item_type'],
        'team_name' => $row['team_name'],
        'price' => (int) $row['price'],
        'payment_method' => $row['payment_method'],
        'files' => $fileNames,
        'status' => $row['status'],
    ];
}

writeJSON(200, ['success' => true, 'registrations' => $registrations]);