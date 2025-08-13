package com.hello.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/webhook/teams") // doit correspondre au chemin que tu as mis après l'URL ngrok dans Teams
public class TeamsWebhookController {

    @PostMapping
    public ResponseEntity<Map<String, Object>> handleTeamsMessage(@RequestBody Map<String, Object> payload) {
        System.out.println("✅ Message reçu de Teams : " + payload);

        // Récupère le texte tapé par l'utilisateur
        String text = (String) payload.get("text");

        // Logique simple pour tester
        String responseText = "Tu as dit : " + text + " 👀";

        // Structure de réponse imposée par Teams
        Map<String, Object> response = new HashMap<>();
        response.put("type", "message");
        response.put("text", responseText);

        System.out.println("Message reçu de Teams : " + payload);
        System.out.println("Réponse à Teams : " + response);

        return ResponseEntity.ok(response);
        
    }
}
