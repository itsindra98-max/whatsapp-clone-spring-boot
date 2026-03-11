package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class ChatController {

    @Autowired
    private ChatMessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // 1. WebSocket endpoint for PRIVATE messages
    @MessageMapping("/chat.private")
    public void sendPrivateMessage(@Payload ChatMessage chatMessage) {
        // Save to DB
        ChatMessage savedMsg = messageRepository.save(chatMessage);

        // Send directly to the recipient's private topic
        messagingTemplate.convertAndSend("/topic/private/" + chatMessage.getRecipient(), savedMsg);

        // Also send back to the sender so their UI updates
        messagingTemplate.convertAndSend("/topic/private/" + chatMessage.getSender(), savedMsg);
    }

    // 2. Fetch history between two users
    @GetMapping("/api/chat/history/{user1}/{user2}")
    public List<ChatMessage> getPrivateHistory(@PathVariable String user1, @PathVariable String user2) {
        return messageRepository.findBySenderAndRecipientOrRecipientAndSenderOrderByTimestampAsc(
                user1, user2, user2, user1
        );
    }

    // 3. Fetch all registered users to show in the Contacts sidebar
    @GetMapping("/api/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 4. WebSocket endpoint for TYPING events (Does NOT save to database)
    @MessageMapping("/chat.typing")
    public void sendTypingEvent(@Payload TypingEvent typingEvent) {
        // Broadcasts to a special typing topic for the specific recipient
        messagingTemplate.convertAndSend("/topic/typing/" + typingEvent.getRecipient(), typingEvent);
    }
}
