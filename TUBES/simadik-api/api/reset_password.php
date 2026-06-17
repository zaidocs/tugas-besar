<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->new_password)) {
    $hashed = password_hash($data->new_password, PASSWORD_BCRYPT);

    $query = "UPDATE users SET password = :password WHERE email = :email";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':password', $hashed);
    $stmt->bindParam(':email', $data->email);

    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(["message" => "Password berhasil diubah."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Gagal mengubah password."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Data tidak lengkap."]);
}
?>