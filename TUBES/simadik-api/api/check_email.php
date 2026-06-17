<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email)) {
    $query = "SELECT id FROM users WHERE email = :email LIMIT 1";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        http_response_code(200);
        echo json_encode(["message" => "Email ditemukan."]);
    } else {
        http_response_code(404);
        echo json_encode(["message" => "Email tidak ditemukan."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Email diperlukan."]);
}
?>