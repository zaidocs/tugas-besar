<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (
    !empty($data->name) &&
    !empty($data->email) &&
    !empty($data->password)
) {
    // Check if email exists
    $check_query = "SELECT id FROM users WHERE email = :email";
    $check_stmt = $pdo->prepare($check_query);
    $check_stmt->bindParam(':email', $data->email);
    $check_stmt->execute();

    if ($check_stmt->rowCount() > 0) {
        http_response_code(400);
        echo json_encode(["message" => "Email already exists."]);
        exit;
    }

    $query = "INSERT INTO users (name, email, password, role, gender) VALUES (:name, :email, :password, 'user', :gender)";
    $stmt = $pdo->prepare($query);

    $password_hash = password_hash($data->password, PASSWORD_BCRYPT);
    $gender = $data->gender ?? null;

    $stmt->bindParam(':name', $data->name);
    $stmt->bindParam(':email', $data->email);
    $stmt->bindParam(':password', $password_hash);
    $stmt->bindParam(':gender', $gender);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "User was created."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to create user."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>