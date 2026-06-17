<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->sender_id) && !empty($data->receiver_id)) {
    $query = "UPDATE chat_messages SET is_read = 1 WHERE receiver_id = :receiver_id AND sender_id = :sender_id";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':receiver_id', $data->receiver_id);
    $stmt->bindParam(':sender_id', $data->sender_id);
    $stmt->execute();

    http_response_code(200);
    echo json_encode(["message" => "Marked as read."]);
} else {
    http_response_code(400);
    echo json_encode(["message" => "sender_id dan receiver_id diperlukan."]);
}
?>