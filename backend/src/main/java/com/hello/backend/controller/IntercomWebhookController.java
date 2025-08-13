package com.hello.backend.controller;

import com.hello.backend.model.ConversationWithMessages;
import com.hello.backend.controller.IntercomService; // S'assurer que le bon package est importé
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/webhook/intercom/conversations")
public class IntercomWebhookController {

    private static final Logger logger = LoggerFactory.getLogger(IntercomWebhookController.class);

    private final IntercomService intercomService;

    public IntercomWebhookController(IntercomService intercomService) {
        this.intercomService = intercomService;
    }

    @GetMapping("/messages")
    public ResponseEntity<?> getAllConversationsWithMessages() {
        try {
            logger.info("📨 Appel à /conversations/messages");
            List<ConversationWithMessages> result = intercomService.getAllConversationsWithMessages();
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(result);
        } catch (Exception e) {
            logger.error("❌ Erreur lors de la récupération des conversations", e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Échec lors de la récupération des conversations : " + e.getMessage()));
        }
    }
}
