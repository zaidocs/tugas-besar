<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(["message" => "user_id is required"]);
    exit;
}

// Get list of users who have a conversation with the specified user_id
$query = "SELECT u.id, u.name, u.email,
                 (SELECT message FROM chat_messages 
                  WHERE (sender_id = u.id AND receiver_id = :uid) 
                     OR (sender_id = :uid AND receiver_id = u.id) 
                  ORDER BY created_at DESC LIMIT 1) as last_message,
                 (SELECT created_at FROM chat_messages 
                  WHERE (sender_id = u.id AND receiver_id = :uid) 
                     OR (sender_id = :uid AND receiver_id = u.id) 
                  ORDER BY created_at DESC LIMIT 1) as last_time,
                 (SELECT COUNT(*) FROM chat_messages 
                  WHERE sender_id = u.id AND receiver_id = :uid AND is_read = 0) as unread_count
          FROM users u
          WHERE u.id IN (
              SELECT sender_id FROM chat_messages WHERE receiver_id = :uid
              UNION 
              SELECT receiver_id FROM chat_messages WHERE sender_id = :uid
          )
          ORDER BY last_time DESC";

$stmt = $pdo->prepare($query);
$stmt->bindParam(':uid', $user_id);
$stmt->execute();

http_response_code(200);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>