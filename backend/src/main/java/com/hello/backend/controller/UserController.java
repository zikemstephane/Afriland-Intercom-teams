package com.hello.backend.controller;

import com.hello.backend.model.User;
import com.hello.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Autoriser les requêtes depuis Angular
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // Endpoint de connexion
    @PostMapping("/login")
    public String login(@RequestBody LoginRequest request) {
        Optional<User> userOptional = userRepository.findByUsername(request.getUsername());

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (user.getPassword().equals(request.getPassword())) {
                return "SUCCESS";
            } else {
                return "INVALID_PASSWORD";
            }
        } else {
            return "USER_NOT_FOUND";
        }
    }

    // Endpoint d'enregistrement
    @PostMapping("/register")
    public String register(@RequestBody User user) {
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return "USER_ALREADY_EXISTS";
        }

        userRepository.save(user);
        return "REGISTERED";
    }

    // Endpoint test
    @GetMapping("/hello")
    public String sayHello(@RequestParam(defaultValue = "Utilisateur") String name) {
        return "Hello " + name;
    }

    // Classe interne pour représenter la requête de connexion
    public static class LoginRequest {
        private String username;
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}
