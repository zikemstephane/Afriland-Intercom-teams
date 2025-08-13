package com.hello.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.hello.backend.service.TeamsNotifierService;


@Service
public class IntercomToTeamsService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final TeamsNotifierService teamsNotifierService;

    @Value("${intercom.token}")
    private String intercomToken;

    public IntercomToTeamsService(TeamsNotifierService teamsNotifierService) {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
        this.teamsNotifierService = teamsNotifierService;
    }

        public void envoyerConversationsEnAttente() {
    try {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + intercomToken);
        headers.set("Accept", "application/json");

        HttpEntity<String> entity = new HttpEntity<>(headers);
        String url = "https://api.intercom.io/conversations";

        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        JsonNode conversations = root.get("conversations");

        if (conversations != null && conversations.isArray()) {
            for (JsonNode conv : conversations) {
                String state = conv.get("state").asText();
                if (!"open".equalsIgnoreCase(state)) continue;

                String id = conv.get("id").asText();
                long createdAt = conv.get("created_at").asLong();

                // ✅ Nom et email de l'utilisateur
                String userName = "Inconnu";
                String userEmail = "Email Non disponible";

                
                JsonNode authorNode = conv.path("source").path("author").path("name");
                if (!authorNode.isMissingNode()) {
                    userName = authorNode.asText();
                }

                JsonNode contacts = conv.path("contacts").path("contacts");
                if (contacts.isArray() && contacts.size() > 0) {
                    JsonNode firstContact = contacts.get(0);
                    JsonNode userData = firstContact.path("name");
                    if (!userData.isMissingNode()) userName = userData.asText();

                    JsonNode emailData = firstContact.path("email");
                    if (!emailData.isMissingNode()) userEmail = emailData.asText();
                }

                // ✅ Dernier message (via le champ 'source')
                String messageHtml = "";
                JsonNode source = conv.path("source");
                if (!source.isMissingNode() && source.has("body")) {
                    messageHtml = source.get("body").asText();
                } else {
                    // fallback via conversation_parts
                    JsonNode parts = conv.path("conversation_parts").path("conversation_parts");
                    if (parts.isArray() && parts.size() > 0) {
                        JsonNode last = parts.get(parts.size() - 1);
                        messageHtml = last.path("body").asText("");
                    }
                }

                // ✅ Nettoyage du HTML
                String messageClean = messageHtml.replaceAll("<[^>]+>", "").trim();

                // ✅ Formatage de la date
                String dateReadable = Instant.ofEpochSecond(createdAt)
                        .atZone(ZoneId.systemDefault())
                        .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));

                // ✅ Lien vers la conversation
                String urlConv = "https://app.intercom.com/a/apps/YOUR_APP_ID/inbox/inbox/all/conversations/" + id;

                // ✅ Message Teams formaté
                String teamsMessage = String.format(
                    "**📨 Nouvelle conversation en attente !**\n" +
                    "- 👤 Utilisateur: %s (%s)\n" +
                    "- 💬 Dernier message: %s\n" +
                    "- 🆔 ID: %s\n" +
                    "- 📅 Créée le: %s\n" +
                    "- 🔗 [Voir dans Intercom](%s)",
                    userName, userEmail, messageClean, id, dateReadable, urlConv
                );

                teamsNotifierService.envoyerMessage(teamsMessage);
            }
        }

    } catch (Exception e) {
        System.err.println("Erreur lors du traitement des conversations : " + e.getMessage());
        e.printStackTrace();
    }
}

}