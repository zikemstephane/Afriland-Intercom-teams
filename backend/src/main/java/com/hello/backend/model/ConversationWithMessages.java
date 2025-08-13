package com.hello.backend.model;

import java.util.Date;
import java.util.List;

public class ConversationWithMessages {
    private String conversationId;
    private List<Message> messages;

    public String getConversationId() {
        return conversationId;
    }

    public void setConversationId(String conversationId) {
        this.conversationId = conversationId;
    }

    public List<Message> getMessages() {
        return messages;
    }

    public void setMessages(List<Message> messages) {
        this.messages = messages;
    }
    // Constructeurs, getters et setters

    public ConversationWithMessages(String conversationId, List<Message> messages) {
        this.conversationId = conversationId;
        this.messages = messages;
    }
}


