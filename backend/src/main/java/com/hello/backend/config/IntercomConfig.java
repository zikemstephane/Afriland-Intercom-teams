package com.hello.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class IntercomConfig {

    @Value("${intercom.token}")
    private String intercomToken;
    @Value("${teams.webhook.url}")
    private String teamsWebhookUrl;

    public String getIntercomToken() {
        return intercomToken;
    }

      public String getTeamsWebhookUrl() {
        return teamsWebhookUrl;
    }
}
