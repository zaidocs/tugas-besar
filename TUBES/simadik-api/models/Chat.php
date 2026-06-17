<?php

class Chat {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getMessages($user1_id, $user2_id) {
        $query = "SELECT * FROM chat_messages 
                  WHERE (sender_id = :u1 AND receiver_id = :u2) 
                     OR (sender_id = :u2 AND receiver_id = :u1)
                  ORDER BY created_at ASC";
        $stmt = $this->pdo->prepare($query);
        $stmt->bindParam(':u1', $user1_id);
        $stmt->bindParam(':u2', $user2_id);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function saveMessage($sender_id, $receiver_id, $message) {
        $query = "INSERT INTO chat_messages (sender_id, receiver_id, message) 
                  VALUES (:sender, :receiver, :message)";
        $stmt = $this->pdo->prepare($query);
        $stmt->bindParam(':sender', $sender_id);
        $stmt->bindParam(':receiver', $receiver_id);
        $stmt->bindParam(':message', $message);
        return $stmt->execute();
    }

    public function getChatPartners($user_id) {
        // Get list of users who have chatted with this user
        $query = "SELECT DISTINCT u.id, u.name, u.email 
                  FROM users u
                  JOIN chat_messages m ON (u.id = m.sender_id OR u.id = m.receiver_id)
                  WHERE (m.sender_id = :uid OR m.receiver_id = :uid)
                    AND u.id != :uid";
        $stmt = $this->pdo->prepare($query);
        $stmt->bindParam(':uid', $user_id);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
?>