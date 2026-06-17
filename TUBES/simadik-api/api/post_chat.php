<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->sender_id) && !empty($data->receiver_id) && !empty($data->message)) {
    $query = "INSERT INTO chat_messages (sender_id, receiver_id, message) VALUES (:sender_id, :receiver_id, :message)";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':sender_id', $data->sender_id);
    $stmt->bindParam(':receiver_id', $data->receiver_id);
    $stmt->bindParam(':message', $data->message);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "Sent."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Failed to send."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>