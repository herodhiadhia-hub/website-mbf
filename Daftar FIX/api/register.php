<?php
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    writeJSON(405, ['success' => false]);
}
$userId = requireLogin();
$itemId = (string) ($_POST['itemId'] ?? '');
$category = (string) ($_POST['category'] ?? '');

function competitionDetails(string $itemId): ?array
{
    $items = [
        'c1' => ['IRHAMNA (Olimpiade PAI)', 2],
        'c2' => ['OCIANS (Olimpiad of Social & Science)', 3],
        'c3' => ['ERUDITE (English Tournament)', 2],
        'c4' => ['STORM (Story Telling)', 1],
        'c5' => ['ESCIMO (English Speech)', 1],
        'c6' => ['BARIKNA (Qiraatul Kutub)', 1],
        'c7' => ['MUTTAQINA (MTQ)', 1],
        'c8' => ['FESBAN (Festival Al-Banjari)', 3],
        'c9' => ['QOBILNA (Kaligrafi)', 1],
        'c10' => ['BALLIGHNA (Pidato Arab)', 1],
    ];
    return $items[$itemId] ?? null;
}

function competitionBatchPrice(string $itemId): ?array
{
    $timezone = new DateTimeZone('Asia/Jakarta');
    $now = new DateTimeImmutable('now', $timezone);
    $start = new DateTimeImmutable('2026-12-01 00:00:00', $timezone);
    $jan = new DateTimeImmutable('2027-01-01 00:00:00', $timezone);
    $feb = new DateTimeImmutable('2027-02-01 00:00:00', $timezone);
    $close = new DateTimeImmutable('2027-03-16 00:00:00', $timezone);
    if ($now < $start || $now >= $close) {
        return null;
    }

    if ($now < $jan) {
        $batchIndex = 0;
    } elseif ($now < $feb) {
        $batchIndex = 1;
    } else {
        $batchIndex = 2;
    }
    if (competitionDetails($itemId) === null) {
        return null;
    }

    $prices = [70000, 80000, 90000];
    if ($itemId === 'c1' || $itemId === 'c3') {
        $prices = [90000, 105000, 115000];
    } elseif ($itemId === 'c2') {
        $prices = [105000, 120000, 135000];
    }
    return [$prices[$batchIndex], 'Batch ' . ($batchIndex + 1)];
}

function registrationInsert(PDO $pdo, array $values): void
{
    $sql = "INSERT INTO registrations
        (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, member2, member3,
        full_name, birth_date, domicile, institution, whatsapp, twibbon_file, story_file, follow_file,
        payment_method, payment_file, extra_json, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULLIF(?, ''), ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')";
    $pdo->prepare($sql)->execute($values);
}

function persistStandardRegistration(PDO $pdo, int $userId, string $category, string $itemId): never
{
    $batchName = '';
    if ($category === 'competition') {
        $details = competitionDetails($itemId);
        if ($details === null) {
            writeJSON(400, ['success' => false, 'message' => 'Cabang lomba tidak valid.']);
        }
        [$itemName, $participantCount] = $details;
        $batch = competitionBatchPrice($itemId);
        if ($batch === null) {
            writeJSON(410, ['success' => false, 'message' => 'Periode pendaftaran lomba sedang tutup.']);
        }
        [$price, $batchName] = $batch;
        if (($_POST['registrationMode'] ?? '') !== 'single') {
            writeJSON(400, ['success' => false, 'message' => 'Pendaftaran lomba harus menggunakan mode Single.']);
        }
    } elseif ($category === 'event' && $itemId === 'e4') {
        $itemName = 'ILC (Indonesian Leadership Competition)';
        $participantCount = 3;
        $price = 110000;
    } else {
        writeJSON(400, ['success' => false, 'message' => 'Pendaftaran tidak valid.']);
    }

    if ((int) ($_POST['price'] ?? 0) !== $price ||
        ($category === 'competition' && ($_POST['batch'] ?? '') !== $batchName)) {
        writeJSON(409, ['success' => false, 'message' => 'Batch atau harga berubah. Muat ulang halaman untuk melihat tagihan terbaru.']);
    }
    $school = trim((string) ($_POST['schoolName'] ?? $_POST['institution'] ?? $_POST['teamName'] ?? ''));
    $schoolEmail = strtolower(trim((string) ($_POST['schoolEmail'] ?? '')));
    $mentorName = trim((string) ($_POST['mentorName'] ?? ''));
    $mentorGender = (string) ($_POST['mentorGender'] ?? '');
    if ($school === '' || !validEmail($schoolEmail) || $mentorName === '' ||
        !in_array($mentorGender, ['Laki-laki', 'Perempuan'], true)) {
        writeJSON(400, ['success' => false, 'message' => 'Lengkapi data sekolah dan pembimbing dengan benar.']);
    }

    $profileStatement = $pdo->prepare('SELECT province, city FROM user_profiles WHERE user_id = ?');
    $profileStatement->execute([$userId]);
    $profile = $profileStatement->fetch() ?: ['province' => '', 'city' => ''];
    $domicile = trim(trim((string) $profile['city']) . ', ' . trim((string) $profile['province']), ', ');

    $participants = [];
    $memberNames = [];
    for ($index = 1; $index <= $participantCount; $index++) {
        $name = trim((string) ($_POST["participantName{$index}"] ?? ''));
        $gender = (string) ($_POST["participantGender{$index}"] ?? '');
        if ($name === '' || !in_array($gender, ['Laki-laki', 'Perempuan'], true)) {
            writeJSON(400, ['success' => false, 'message' => "Lengkapi nama dan jenis kelamin peserta {$index}."]);
        }
        try {
            $photo = saveOptionalFile("participantPhoto{$index}");
            $studentCard = saveOptionalFile("studentCard{$index}");
            $twibbon = saveOptionalFile("twibbonProof{$index}");
        } catch (Throwable $error) {
            writeJSON(400, ['success' => false, 'message' => $error->getMessage()]);
        }
        if ($photo === '' || $studentCard === '' || $twibbon === '') {
            writeJSON(400, ['success' => false, 'message' => "Foto 3x4, kartu pelajar, dan twibbon peserta {$index} wajib diunggah."]);
        }
        $memberNames[] = $name;
        $participants[] = [
            'name' => $name,
            'gender' => $gender,
            'photoFile' => $photo,
            'studentCardFile' => $studentCard,
            'twibbonFile' => $twibbon,
        ];
    }

    try {
        $poster = saveOptionalFile('posterProof');
        $instagram = saveOptionalFile('instagramFollowProof');
        $tiktok = saveOptionalFile('tiktokFollowProof');
        $payment = saveOptionalFile('paymentProof');
    } catch (Throwable $error) {
        writeJSON(400, ['success' => false, 'message' => $error->getMessage()]);
    }
    if ($poster === '' || $instagram === '' || $tiktok === '' || $payment === '') {
        writeJSON(400, ['success' => false, 'message' => 'Bukti poster, follow Instagram, follow TikTok, dan pembayaran wajib diunggah.']);
    }

    $extraJSON = json_encode([
        'batch' => $batchName,
        'schoolEmail' => $schoolEmail,
        'mentorName' => $mentorName,
        'mentorGender' => $mentorGender,
        'participants' => $participants,
        'posterFile' => $poster,
        'twibbonFile' => $participants[0]['twibbonFile'],
        'instagramFollowFile' => $instagram,
        'tiktokFollowFile' => $tiktok,
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($extraJSON === false) {
        writeJSON(500, ['success' => false, 'message' => 'Gagal memproses data pendaftaran.']);
    }

    $participantType = $participantCount > 1 ? 'kelompok' : 'individu';
    $whatsapp = trim((string) ($_POST['whatsapp'] ?? ''));
    $registrationId = newRegistrationId();
    try {
        registrationInsert($pdo, [
            $registrationId, $userId, $category, $itemId, $itemName, $participantType, $price,
            $participantCount > 1 ? $school : '', $memberNames[1] ?? '', $memberNames[2] ?? '',
            $memberNames[0], '', $domicile, $school, $whatsapp, $participants[0]['twibbonFile'],
            $poster, $instagram, (string) ($_POST['paymentMethod'] ?? ''), $payment, $extraJSON,
        ]);
        if ($whatsapp !== '') {
            $pdo->prepare("UPDATE users SET whatsapp = IF(whatsapp = '', ?, whatsapp) WHERE id = ?")
                ->execute([$whatsapp, $userId]);
        }
    } catch (PDOException $error) {
        error_log('Gagal menyimpan pendaftaran: ' . $error->getMessage());
        writeJSON(500, ['success' => false, 'message' => 'Gagal menyimpan pendaftaran.']);
    }
    writeJSON(200, ['success' => true, 'regId' => $registrationId]);
}

function persistGalangCeria(PDO $pdo, int $userId): never
{
    $payment = '';
    try {
        $payment = saveOptionalFile('paymentProof');
    } catch (Throwable $error) {
        writeJSON(400, ['success' => false, 'message' => $error->getMessage()]);
    }
    if ($payment === '') {
        writeJSON(400, ['success' => false, 'message' => 'Bukti pembayaran pendaftaran wajib diunggah.']);
    }

    $pangkalan = trim((string) ($_POST['gcPangkalan'] ?? ''));
    $alamat = trim((string) ($_POST['gcAlamat'] ?? ''));
    $regu1 = trim((string) ($_POST['gcRegu1'] ?? ''));
    $whatsapp = trim((string) ($_POST['whatsapp'] ?? ''));
    $fieldMap = [
        'anggotaRegu1File' => 'gcAnggotaRegu1File',
        'biodataRegu1File' => 'gcBiodataRegu1File',
        'anggotaRegu2File' => 'gcAnggotaRegu2File',
        'biodataRegu2File' => 'gcBiodataRegu2File',
        'biodataPembinaFile' => 'gcBiodataPembinaFile',
        'suratOfficialFile' => 'gcSuratOfficialFile',
        'followFile' => 'gcFollowProof',
        'storyFile' => 'gcStoryProof',
        'twibbon1File' => 'gcTwibbonRegu1',
        'twibbon2File' => 'gcTwibbonRegu2',
    ];
    $uploads = [];
    try {
        foreach ($fieldMap as $key => $fieldName) {
            $uploads[$key] = saveOptionalFile($fieldName);
        }
    } catch (Throwable $error) {
        writeJSON(400, ['success' => false, 'message' => $error->getMessage()]);
    }
    if ($pangkalan === '' || $regu1 === '' || $uploads['anggotaRegu1File'] === '' ||
        $uploads['biodataRegu1File'] === '' || $uploads['biodataPembinaFile'] === '' ||
        $uploads['suratOfficialFile'] === '' || $uploads['followFile'] === '' ||
        $uploads['storyFile'] === '' || $uploads['twibbon1File'] === '') {
        writeJSON(400, ['success' => false, 'message' => 'Mohon lengkapi seluruh data dan berkas wajib untuk Regu 1, Pembina, Official, dan Bukti Sosmed.']);
    }

    $extraJSON = json_encode([
        'pangkalan' => $pangkalan,
        'alamatPangkalan' => $alamat,
        'gugusDepan' => trim((string) ($_POST['gcGudep'] ?? '')),
        'regu1' => $regu1,
        'regu2' => trim((string) ($_POST['gcRegu2'] ?? '')),
        'anggotaRegu1File' => $uploads['anggotaRegu1File'],
        'biodataRegu1File' => $uploads['biodataRegu1File'],
        'anggotaRegu2File' => $uploads['anggotaRegu2File'],
        'biodataRegu2File' => $uploads['biodataRegu2File'],
        'pembina' => trim((string) ($_POST['gcPembina'] ?? '')),
        'biodataPembinaFile' => $uploads['biodataPembinaFile'],
        'official' => trim((string) ($_POST['gcOfficial'] ?? '')),
        'suratOfficialFile' => $uploads['suratOfficialFile'],
        'twibbonRegu2File' => $uploads['twibbon2File'],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($extraJSON === false) {
        writeJSON(500, ['success' => false, 'message' => 'Gagal memproses data pendaftaran.']);
    }

    $registrationId = newRegistrationId();
    $statement = $pdo->prepare("INSERT INTO registrations
        (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, full_name, domicile,
        institution, whatsapp, twibbon_file, story_file, follow_file, payment_method, payment_file, extra_json, status)
        VALUES (?, ?, 'event', 'e1', 'GALANG CERIA', 'kelompok', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')");
    try {
        $statement->execute([
            $registrationId, $userId, (int) ($_POST['price'] ?? 0), $regu1,
            trim((string) ($_POST['gcPembina'] ?? '')), $alamat, $pangkalan, $whatsapp,
            $uploads['twibbon1File'], $uploads['storyFile'], $uploads['followFile'],
            (string) ($_POST['paymentMethod'] ?? ''), $payment, $extraJSON,
        ]);
    } catch (PDOException $error) {
        error_log('Gagal menyimpan pendaftaran Galang Ceria: ' . $error->getMessage());
        writeJSON(500, ['success' => false, 'message' => 'Gagal menyimpan pendaftaran Galang Ceria.']);
    }
    writeJSON(200, ['success' => true, 'regId' => $registrationId]);
}

if ($category === 'competition' || ($category === 'event' && $itemId === 'e4')) {
    persistStandardRegistration($pdo, $userId, $category, $itemId);
}
if ($category !== 'event' || $itemId !== 'e1') {
    writeJSON(400, ['success' => false, 'message' => 'Sub-event ini tidak diselenggarakan.']);
}
persistGalangCeria($pdo, $userId);
