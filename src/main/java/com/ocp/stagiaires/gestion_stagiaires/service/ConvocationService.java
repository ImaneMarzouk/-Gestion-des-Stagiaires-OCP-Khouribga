package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.Convocation;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.ConvocationRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.StagiaireRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ConvocationService {

    private final ConvocationRepository convocationRepo;
    private final StagiaireRepository stagiaireRepo;

    public ConvocationService(ConvocationRepository convocationRepo, StagiaireRepository stagiaireRepo) {
        this.convocationRepo = convocationRepo;
        this.stagiaireRepo = stagiaireRepo;
    }

    // Création automatique lors de l'ajout d'un stagiaire
    public void creerConvocationPourStagiaire(Long idStagiaire) {
        if (convocationRepo.findByStagiaireIdStagiaire(idStagiaire).isEmpty()) {
            Stagiaire stagiaire = stagiaireRepo.findById(idStagiaire)
                    .orElseThrow(() -> new RuntimeException("Stagiaire non trouvé"));

            Convocation convocation = new Convocation();
            convocation.setStagiaire(stagiaire);
            convocationRepo.save(convocation);
        }
    }

    public List<Convocation> getAll() {
        return convocationRepo.findAll();
    }

    public void incrementerTelechargements(Long idConvocation) {
        Convocation c = convocationRepo.findById(idConvocation)
                .orElseThrow(() -> new RuntimeException("Convocation non trouvée"));
        c.setNombreTelechargements(c.getNombreTelechargements() + 1);
        convocationRepo.save(c);
    }
}
