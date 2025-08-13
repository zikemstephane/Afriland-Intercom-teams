package com.hello.backend.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hello.backend.config.IntercomConfig;
import com.hello.backend.model.ConversationWithMessages;
import com.hello.backend.model.Message;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class IntercomService {
    private static final Logger logger = LoggerFactory.getLogger(IntercomService.class);
    private static final String BASE_URL = "https://api.intercom.io/conversations";
    private final IntercomConfig config;
    private static final int MAX_CONVERSATIONS = 30;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public IntercomService(IntercomConfig config, RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.config = config;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        logger.info("IntercomService initialized with base URL: {}", BASE_URL);
    }

    public List<ConversationWithMessages> getAllConversationsWithMessages() throws JsonProcessingException {
        logger.info("Calling Intercom API URL: {}", BASE_URL);
        logger.info("Starting to fetch all conversations with messages");
        List<String> conversationIds = getAllConversationIds();
        logger.debug("Found {} conversation IDs", conversationIds.size());

        List<ConversationWithMessages> result = new ArrayList<>();
        int totalMessages = 0;

        for (String conversationId : conversationIds) {
            logger.debug("Fetching messages for conversation ID: {}", conversationId);
            List<Message> messages = getMessagesForConversation(conversationId);
            totalMessages += messages.size();
            result.add(new ConversationWithMessages(conversationId, messages));
            logger.debug("Found {} messages for conversation ID: {}", messages.size(), conversationId);
        }

        logger.info("Completed fetching messages. Total conversations: {}, Total messages: {}",
                result.size(), totalMessages);
        return result;
    }

    private List<String> getAllConversationIds() throws JsonProcessingException {
        logger.info("➡️ Démarrage de la récupération des IDs de conversations");
        List<String> ids = new ArrayList<>();
        String nextUrl = BASE_URL;
        int pageCount = 0;

        while (nextUrl != null && ids.size() < MAX_CONVERSATIONS) {
            pageCount++;
            logger.info("🔄 Récupération de la page {}", pageCount);
            logger.debug("➡️ URL appelée : {}", nextUrl);

            ResponseEntity<String> response;
            try {
                response = makeIntercomRequest(nextUrl);
            } catch (Exception e) {
                logger.error("🚨 Exception lors de l’appel à l’API Intercom", e);
                throw e;
            }

            if (response.getStatusCode() != HttpStatus.OK) {
                logger.error("❌ Échec de la récupération des IDs. Status: {}", response.getStatusCode());
                throw new RuntimeException("Erreur HTTP : " + response.getStatusCode());
            }

            logger.debug("✅ Réponse reçue : {}", response.getBody());
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode conversations = root.path("conversations");

            int count = 0;
            for (JsonNode conv : conversations) {
                if (ids.size() >= MAX_CONVERSATIONS) break; // 🛑 Stop si limite atteinte
                String id = conv.path("id").asText();
                ids.add(id);
                count++;
            }

            logger.info("➕ {} conversations ajoutées depuis page {}", count, pageCount);
            nextUrl = getNextPageUrl(root);

            if (nextUrl != null && ids.size() < MAX_CONVERSATIONS) {
                logger.info("📦 Page suivante trouvée : {}", nextUrl);
            }
        }

        logger.info("✅ Total des conversations récupérées : {} (pages: {})", ids.size(), pageCount);
        return ids;
    }

    public List<Message> getMessagesForConversation(String conversationId) {
        String url = "https://api.intercom.io/conversations/" + conversationId;
        logger.info("🔍 Récupération des messages pour la conversation: {}", url);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + config.getIntercomToken());
            headers.set("Accept", "application/json");

            HttpEntity<String> request = new HttpEntity<>(headers);
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, request, String.class);

            // 🔎 Parser la réponse
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode parts = root.path("conversation_parts").path("conversation_parts");

            List<Message> messages = new ArrayList<>();
            for (JsonNode node : parts) {
                messages.add(createMessage(node));
            }

            return messages;
        } catch (HttpClientErrorException.NotFound ex) {
            logger.warn("❌ Conversation introuvable (ID: {}). URL: {}", conversationId, url);
            return Collections.emptyList();
        } catch (Exception e) {
            logger.error("💥 Erreur lors de la récupération des messages", e);
            return Collections.emptyList();
        }
    }


    private Message createMessage(JsonNode node) {
        Message message = new Message();
        message.setId(node.path("id").asText());
        message.setBody(node.path("body").asText());
        message.setCreatedAt(new Date(node.path("created_at").asLong() * 1000));
        logger.trace("Created message with ID: {}", message.getId());
        return message;
    }

    private String getNextPageUrl(JsonNode node) {
        if (node.has("pages") && node.path("pages").has("next")) {
            String nextPath = node.path("pages").path("next").asText();
            String url = nextPath.startsWith("http") ? nextPath : BASE_URL + nextPath;
            logger.trace("Next page URL found: {}", url);
            return url;
        }
        logger.trace("No more pages available");
        return null;
    }

    private ResponseEntity<String> makeIntercomRequest(String url) {
        try {
            logger.debug("Making request to Intercom API: {}", url);
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + config.getIntercomToken());
            headers.set("Accept", MediaType.APPLICATION_JSON_VALUE);

            return restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    String.class
            );
        } catch (Exception e) {
            logger.error("❌ Erreur lors de l'appel à Intercom API: {}", e.getMessage(), e);
            throw new RuntimeException("Erreur d'appel à Intercom API", e);
        }
    }

}