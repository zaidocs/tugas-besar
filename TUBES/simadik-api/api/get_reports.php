<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$query = "SELECT * FROM reports ORDER BY created_at DESC";
$stmt = $pdo->prepare($query);
$stmt->execute();

$reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

http_response_code(200);
echo json_encode($reports);
?>