package com.hello.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import ch.qos.logback.core.net.SyslogOutputStream;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Service
public class TeamsNotifierService {

    private final RestTemplate restTemplate;

    @Value("${teams.webhook.url}")
    private String teamsWebhookUrl;

    public TeamsNotifierService() {
        this.restTemplate = new RestTemplate();
    }

    public void envoyerMessage(String message) {
    envoyerMessageTeams(message);
}

    public void envoyerDepuisIntercom(Map<String, Object> intercomData) {
        try {
            // Accès aux données imbriquées
            Map<String, Object> source = (Map<String, Object>) intercomData.get("source");
            Map<String, Object> author = (Map<String, Object>) source.get("author");

            // Extraction
            String body = (String) source.getOrDefault("body", "(aucun message)");
            String type = (String) intercomData.getOrDefault("type", "inconnu");
           Object rawWaiting = intercomData.get("waiting_since");
            long waitingSince = 0L;

            if (rawWaiting instanceof Number) {
                waitingSince = ((Number) rawWaiting).longValue();
                if (waitingSince > 9999999999L) { // cas millisecondes
                    waitingSince = waitingSince / 1000;
                }
            }


            String name = (String) author.getOrDefault("name", "Nom inconnu");

            // Formatage de la date
            String dateReadable = Instant.ofEpochSecond(waitingSince)
                    .atZone(ZoneId.systemDefault())
                    .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));

            // Message à envoyer à Teams
            String message = String.format(
                "📨 Nouvelle conversation Intercom :\n\n👤 *Nom* : %s\n🕒 *Reçu depuis* : %s\n💬 *Message* : %s\n🧾 *Type* : %s",
                name.replace("*", ""), dateReadable, body.replace("*", ""), type
            );
            // Envoi
            envoyerMessageTeams(message);

        } catch (Exception e) {
            System.err.println("Erreur dans le traitement ou l'envoi à Teams : " + e.getMessage());
        }
    }

    private void envoyerMessageTeams(String message) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String jsonPayload = String.format("{\"text\": \"%s\"}", message.replace("\"", "\\\""));

        HttpEntity<String> request = new HttpEntity<>(jsonPayload, headers);

        restTemplate.postForEntity(teamsWebhookUrl, request, String.class);

        // System.out.println("Message envoyer a teams :\n" + message);
    }

    
    
}
