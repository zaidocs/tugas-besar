<?php
require_once '../config/headers.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->report_id) && !empty($data->status)) {
    try {
        $pdo->beginTransaction();

        // Update status in reports table
        $update_query = "UPDATE reports SET status = :status WHERE id = :id";
        $update_stmt = $pdo->prepare($update_query);
        $update_stmt->bindParam(':status', $data->status);
        $update_stmt->bindParam(':id', $data->report_id);
        $update_stmt->execute();

        // Add response to responses table
        if (!empty($data->response_text) && !empty($data->admin_id)) {
            $response_query = "INSERT INTO responses (report_id, admin_id, response_text) VALUES (:report_id, :admin_id, :response_text)";
            $response_stmt = $pdo->prepare($response_query);
            $response_stmt->bindParam(':report_id', $data->report_id);
            $response_stmt->bindParam(':admin_id', $data->admin_id);
            $response_stmt->bindParam(':response_text', $data->response_text);
            $response_stmt->execute();
        }

        $pdo->commit();
        http_response_code(200);
        echo json_encode(["message" => "Report updated successfully."]);
    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(["message" => "Failed to update report: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>