// src/main/java/com/ocp/stagiaires/gestion_stagiaires/service/UtilisateurService.java
package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.Utilisateur;
import com.ocp.stagiaires.gestion_stagiaires.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

import java.util.Optional;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;


@Service
public class UtilisateurService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Optional<Utilisateur> login(String email, String motDePasse) {
        return utilisateurRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(motDePasse, u.getMotDePasse()));
    }

    public Utilisateur save(Utilisateur utilisateur) {
        // تشفير كلمة السر عند حفظ المستخدم
        utilisateur.setMotDePasse(passwordEncoder.encode(utilisateur.getMotDePasse()));
        return utilisateurRepository.save(utilisateur);
    }
    public List<Utilisateur> getAll() {
        return utilisateurRepository.findAll();
    }

}
