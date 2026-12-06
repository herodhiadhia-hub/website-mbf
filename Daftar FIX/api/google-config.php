<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    writeJSON(405, ['success' => false]);
}
writeJSON(200, ['clientId' => GOOGLE_CLIENT_ID]);