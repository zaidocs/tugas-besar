<?php
require_once '../models/Chat.php';

class ChatController {
    private $chatModel;

    public function __construct($pdo) {
        $this->chatModel = new Chat($pdo);
    }

    public function getMessages($user1_id, $user2_id) {
        if (empty($user1_id) || empty($user2_id)) {
            return ["status" => 400, "data" => ["message" => "Missing user IDs"]];
        }

        $messages = $this->chatModel->getMessages($user1_id, $user2_id);
        return ["status" => 200, "data" => $messages];
    }

    public function sendMessage($sender_id, $receiver_id, $message) {
        if (empty($sender_id) || empty($receiver_id) || empty($message)) {
            return ["status" => 400, "data" => ["message" => "Incomplete data"]];
        }

        $success = $this->chatModel->saveMessage($sender_id, $receiver_id, $message);
        if ($success) {
            return ["status" => 201, "data" => ["message" => "Message sent"]];
        } else {
            return ["status" => 500, "data" => ["message" => "Failed to send message"]];
        }
    }

    public function getChatPartners($user_id) {
        if (empty($user_id)) {
            return ["status" => 400, "data" => ["message" => "Missing user ID"]];
        }

        $partners = $this->chatModel->getChatPartners($user_id);
        return ["status" => 200, "data" => $partners];
    }
}
?>