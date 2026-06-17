<?php
require_once '../config/headers.php';
require_once '../config/db.php';

if (!empty($_GET['sender_id']) && !empty($_GET['receiver_id'])) {
    $sender_id = $_GET['sender_id'];
    $receiver_id = $_GET['receiver_id'];

    $query = "SELECT * FROM chat_messages 
              WHERE (sender_id = :sender_id AND receiver_id = :receiver_id) 
                 OR (sender_id = :receiver_id AND receiver_id = :sender_id) 
              ORDER BY created_at ASC";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':sender_id', $sender_id);
    $stmt->bindParam(':receiver_id', $receiver_id);
    $stmt->execute();

    http_response_code(200);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} else {
    http_response_code(400);
    echo json_encode(["message" => "sender_id dan receiver_id diperlukan."]);
}
?>