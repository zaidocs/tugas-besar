<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$category   = $_POST['category']   ?? '';
$content    = $_POST['content']    ?? '';
$school     = $_POST['school']     ?? '';
$user_id    = $_POST['user_id']    ?? null;
$is_anonymous = isset($_POST['is_anonymous']) ? filter_var($_POST['is_anonymous'], FILTER_VALIDATE_BOOLEAN) : false;

if (empty($category) || empty($content) || empty($school)) {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
    exit;
}

// Handle upload foto
$photo_path = null;
if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
    $allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    $file_type = mime_content_type($_FILES['photo']['tmp_name']);

    if (!in_array($file_type, $allowed_types)) {
        http_response_code(400);
        echo json_encode(["message" => "Format file tidak didukung. Gunakan JPG, PNG, atau WEBP."]);
        exit;
    }

    $max_size = 5 * 1024 * 1024; // 5MB
    if ($_FILES['photo']['size'] > $max_size) {
        http_response_code(400);
        echo json_encode(["message" => "Ukuran file maksimal 5MB."]);
        exit;
    }

    $upload_dir = __DIR__ . '/../../uploads/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    $ext = pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION);
    $filename = 'laporan_' . uniqid() . '.' . $ext;
    $destination = $upload_dir . $filename;

    if (!move_uploaded_file($_FILES['photo']['tmp_name'], $destination)) {
        http_response_code(500);
        echo json_encode(["message" => "Gagal mengupload foto."]);
        exit;
    }

    $photo_path = 'uploads/' . $filename;
}

// Generate tracking code
$tracking_code = "SDK-" . strtoupper(substr(uniqid(), 7));

$query = "INSERT INTO reports (user_id, tracking_code, category, school, content, is_anonymous, status, priority, photo_path) 
          VALUES (:user_id, :tracking_code, :category, :school, :content, :is_anonymous, 'pending', 'medium', :photo_path)";

$stmt = $pdo->prepare($query);
$stmt->bindParam(':user_id',      $user_id);
$stmt->bindParam(':tracking_code',$tracking_code);
$stmt->bindParam(':category',     $category);
$stmt->bindParam(':school',       $school);
$stmt->bindParam(':content',      $content);
$stmt->bindParam(':is_anonymous', $is_anonymous, PDO::PARAM_BOOL);
$stmt->bindParam(':photo_path',   $photo_path);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode([
        "message"       => "Report submitted successfully.",
        "tracking_code" => $tracking_code,
        "photo_path"    => $photo_path
    ]);
} else {
    http_response_code(503);
    echo json_encode(["message" => "Unable to submit report."]);
}
?>