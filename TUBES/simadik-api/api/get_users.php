<?php
require_once '../config/headers.php';
require_once '../config/db.php';

try {
    $query = "SELECT id, name, email, role, gender, created_at FROM users ORDER BY created_at DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $users = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode($users);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => "Failed to fetch users: " . $e->getMessage()]);
}
?>