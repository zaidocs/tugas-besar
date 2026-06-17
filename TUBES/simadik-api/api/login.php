<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
    $email = $data->email;
    $password = $data->password;

    $query = "SELECT * FROM users WHERE email = :email LIMIT 0,1";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':email', $email);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (password_verify($password, $row['password'])) {
            // Success
            // In a real app, you'd generate a JWT here. 
            // For this project, we'll return user data and a simple status.
            unset($row['password']); // Don't return password
            http_response_code(200);
            echo json_encode([
                "message" => "Login successful.",
                "user" => $row
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Login failed. Invalid password."]);
        }
    } else {
        http_response_code(404);
        echo json_encode(["message" => "User not found."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>