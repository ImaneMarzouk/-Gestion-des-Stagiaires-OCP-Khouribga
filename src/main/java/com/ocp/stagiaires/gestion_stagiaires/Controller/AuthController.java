// src/main/java/com/ocp/stagiaires/gestion_stagiaires/controller/AuthController.java
package com.ocp.stagiaires.gestion_stagiaires.controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Utilisateur;
import com.ocp.stagiaires.gestion_stagiaires.repository.UtilisateurRepository;
import com.ocp.stagiaires.gestion_stagiaires.service.UtilisateurService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000") // connect frontend
public class AuthController {

    @Autowired
    private UtilisateurService utilisateurService;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;


    @PostMapping("/login")
    public Optional<Utilisateur> login(@RequestBody Utilisateur loginRequest) {
        return utilisateurService.login(loginRequest.getEmail(), loginRequest.getMotDePasse());
    }


    @GetMapping("/utilisateurs")
    public List<Utilisateur> getAllUtilisateurs() {
        return utilisateurService.getAll();
    }
    @DeleteMapping("/api/utilisateurs/{id}")
    public ResponseEntity<?> deleteUtilisateur(@PathVariable Long id) {
        utilisateurRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }



    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Utilisateur utilisateur) {
        if (utilisateurRepository.existsByEmail(utilisateur.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body("Email déjà utilisé.");
        }


        utilisateur.setMotDePasse(passwordEncoder.encode(utilisateur.getMotDePasse()));
        utilisateurRepository.save(utilisateur);

        return ResponseEntity.ok(Map.of("message", "Utilisateur ajouté avec succès."));

    }
}
