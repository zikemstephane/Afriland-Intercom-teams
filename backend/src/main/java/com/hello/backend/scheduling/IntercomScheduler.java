package com.hello.backend.scheduling;

import com.hello.backend.service.IntercomToTeamsService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class IntercomScheduler {

    private final IntercomToTeamsService service;

    public IntercomScheduler(IntercomToTeamsService service) {
        this.service = service;
    }

    // Toutes les 5 minutes
    @Scheduled(fixedRate = 5 * 60 * 1000)
    public void run() {
        service.envoyerConversationsEnAttente();
    }
}
