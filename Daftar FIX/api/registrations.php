<?php
require_once __DIR__ . '/config.php';

$userId = getSessionUserId();
if ($userId === null) {
    writeJSON(200, ['loggedIn' => false]);
}

$statement = $pdo->prepare("SELECT email, COALESCE(whatsapp, '') AS whatsapp FROM users WHERE id = ?");
$statement->execute([$userId]);
$user = $statement->fetch();
if (!$user) {
    writeJSON(200, ['loggedIn' => false]);
}

$profileStatement = $pdo->prepare('SELECT institution, province_code, province, city FROM user_profiles WHERE user_id = ?');
$profileStatement->execute([$userId]);
$profile = $profileStatement->fetch() ?: ['institution' => '', 'province_code' => '', 'province' => '', 'city' => ''];

$registrationStatement = $pdo->prepare("SELECT reg_id, category, item_id, item_name, item_type, price,
    COALESCE(team_name,'') AS team_name, COALESCE(member2,'') AS member2, COALESCE(member3,'') AS member3,
    full_name, COALESCE(birth_date,'') AS birth_date, COALESCE(domicile,'') AS domicile, institution,
    COALESCE(whatsapp,'') AS whatsapp, payment_method, COALESCE(extra_json,'{}') AS extra_json, status
    FROM registrations WHERE user_id = ? ORDER BY id ASC");
$registrationStatement->execute([$userId]);
$registrations = $registrationStatement->fetchAll();
foreach ($registrations as &$registration) {
    $registration['price'] = (int) $registration['price'];
}
unset($registration);

writeJSON(200, [
    'loggedIn' => true,
    'profile' => [
        'email' => $user['email'],
        'whatsapp' => $user['whatsapp'],
        'institution' => $profile['institution'],
        'provinceCode' => $profile['province_code'],
        'province' => $profile['province'],
        'city' => $profile['city'],
    ],
    'registrations' => $registrations,
]);