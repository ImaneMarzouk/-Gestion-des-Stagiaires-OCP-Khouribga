package com.ocp.stagiaires.gestion_stagiaires.Controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Affectation;
import com.ocp.stagiaires.gestion_stagiaires.model.Ecole;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.model.Utilisateur;
import com.ocp.stagiaires.gestion_stagiaires.repository.AffectationRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.EcoleRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.UtilisateurRepository;
import com.ocp.stagiaires.gestion_stagiaires.service.StagiaireService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stagiaires")
@CrossOrigin(origins = "http://localhost:3000") // Ajustez cette URL à celle de votre frontend
public class StagiaireController {

    @Autowired
    private StagiaireService stagiaireService;

    @Autowired
    private AffectationRepository affectationRepository;

    @Autowired
    private EcoleRepository ecoleRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;


    @GetMapping
    public List<Stagiaire> getAllStagiaires() {
        return stagiaireService.getAllStagiaires();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Stagiaire> getStagiaireById(@PathVariable Long id) {
        return stagiaireService.getStagiaireById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @GetMapping("/stagiaires")
    public ResponseEntity<List<Stagiaire>> getStagiairesByStatut(@RequestParam String statut) {
        List<Stagiaire> stagiaires = stagiaireService.findByStatut(statut);
        return ResponseEntity.ok(stagiaires);
    }


    @PostMapping
    public ResponseEntity<?> createStagiaire(@RequestBody Stagiaire stagiaire) {
        try {
            Long idAffectation = stagiaire.getAffectation() != null ? stagiaire.getAffectation().getIdAffectation() : null;
            if (idAffectation == null)
                throw new RuntimeException("Veuillez sélectionner une affectation.");

            Affectation affectation = affectationRepository.findById(idAffectation)
                    .orElseThrow(() -> new RuntimeException("Affectation introuvable."));

            Long idEcole = stagiaire.getEcole() != null ? stagiaire.getEcole().getIdEcole() : null;
            if (idEcole == null)
                throw new RuntimeException("Veuillez sélectionner une école.");

            Ecole ecole = ecoleRepository.findById(idEcole)
                    .orElseThrow(() -> new RuntimeException("École introuvable."));



            // Set des entités
            stagiaire.setAffectation(affectation);
            stagiaire.setEcole(ecole);


            Stagiaire created = stagiaireService.createStagiaire(stagiaire);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }



    @PutMapping("/{id}")
    public ResponseEntity<Stagiaire> updateStagiaire(@PathVariable Long id, @RequestBody Stagiaire stagiaireDetails) {
        try {
            Stagiaire updatedStagiaire = stagiaireService.updateStagiaire(id, stagiaireDetails);
            return ResponseEntity.ok(updatedStagiaire);
        } catch (RuntimeException e) {
            System.err.println("Erreur lors de la mise à jour du stagiaire: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<HttpStatus> deleteStagiaire(@PathVariable Long id) {
        try {
            stagiaireService.deleteStagiaire(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (RuntimeException e) {
            System.err.println("Erreur lors de la suppression du stagiaire: " + e.getMessage());
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}