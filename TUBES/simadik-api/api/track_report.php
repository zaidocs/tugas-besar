<?php
require_once '../config/headers.php';
require_once '../config/db.php';

if (!empty($_GET['tracking_code'])) {
    $tracking_code = $_GET['tracking_code'];

    $query = "SELECT r.*, res.response_text, res.created_at as response_date 
              FROM reports r 
              LEFT JOIN responses res ON r.id = res.report_id 
              WHERE r.tracking_code = :tracking_code 
              ORDER BY res.created_at DESC";
    
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':tracking_code', $tracking_code);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        http_response_code(200);
        echo json_encode($results);
    } else {
        http_response_code(404);
        echo json_encode(["message" => "Laporan tidak ditemukan."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Kode tracking diperlukan."]);
}
?>