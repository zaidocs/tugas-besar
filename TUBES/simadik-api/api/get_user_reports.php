<?php
require_once '../config/headers.php';
require_once '../config/db.php';

if (!empty($_GET['user_id'])) {
    $user_id = $_GET['user_id'];

    $query = "SELECT id, tracking_code, category, status, created_at 
              FROM reports 
              WHERE user_id = :user_id 
              ORDER BY created_at DESC 
              LIMIT 5";
    
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();

    http_response_code(200);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} else {
    http_response_code(400);
    echo json_encode(["message" => "user_id diperlukan."]);
}
?>