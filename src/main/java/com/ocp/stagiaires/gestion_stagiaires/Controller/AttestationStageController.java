package com.ocp.stagiaires.gestion_stagiaires.Controller;


import com.ocp.stagiaires.gestion_stagiaires.model.AttestationStage;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.StagiaireRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.AttestationStageRepository;
import com.ocp.stagiaires.gestion_stagiaires.service.AttestationStageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/attestations")
@CrossOrigin
public class AttestationStageController {

    private final AttestationStageService attestationService;
    private final StagiaireRepository stagiaireRepo;

    public AttestationStageController(AttestationStageService attestationService, StagiaireRepository stagiaireRepo) {
        this.attestationService = attestationService;
        this.stagiaireRepo = stagiaireRepo;
    }

    @PostMapping("/verifier/{idStagiaire}")
    public ResponseEntity<?> verifierDocuments(@PathVariable Long idStagiaire, @RequestBody AttestationStage attestationBody) {
        Optional<Stagiaire> stagiaireOpt = stagiaireRepo.findById(idStagiaire);
        if (stagiaireOpt.isEmpty()) return ResponseEntity.notFound().build();

        Stagiaire stagiaire = stagiaireOpt.get();
        Optional<AttestationStage> existante = attestationService.getByStagiaire(stagiaire);

        AttestationStage attestation = existante.orElse(new AttestationStage());
        attestation.setStagiaire(stagiaire);
        attestation.setConvocationReçue(attestationBody.isConvocationReçue());
        attestation.setRapportReçu(attestationBody.isRapportReçu());
        attestation.setFichePresenceReçue(attestationBody.isFichePresenceReçue());
        attestation.setCopieCINReçue(attestationBody.isCopieCINReçue());
        attestation.setAppreciationReçue(attestationBody.isAppreciationReçue());

        attestationService.save(attestation);
        return ResponseEntity.ok(attestation);
    }

    @PostMapping("/incrementer-telechargement/{idStagiaire}")
    public ResponseEntity<?> incrementerTelechargement(@PathVariable Long idStagiaire) {
        Optional<Stagiaire> stagiaireOpt = stagiaireRepo.findById(idStagiaire);
        if (stagiaireOpt.isEmpty()) return ResponseEntity.notFound().build();

        Optional<AttestationStage> attestationOpt = attestationService.getByStagiaire(stagiaireOpt.get());
        if (attestationOpt.isEmpty()) return ResponseEntity.notFound().build();

        attestationService.incrementDownloadCount(attestationOpt.get());
        return ResponseEntity.ok().build();
    }
    @GetMapping("/{idStagiaire}")
    public ResponseEntity<?> getAttestationByStagiaire(@PathVariable Long idStagiaire) {
        Optional<Stagiaire> stagiaireOpt = stagiaireRepo.findById(idStagiaire);
        if (stagiaireOpt.isEmpty()) return ResponseEntity.notFound().build();

        Optional<AttestationStage> attestationOpt = attestationService.getByStagiaire(stagiaireOpt.get());
        return attestationOpt
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }
    @GetMapping(value = {"", "/"})
    public ResponseEntity<List<AttestationStage>> getAllAttestations() {
        List<AttestationStage> attestations = attestationService.findAllWithStagiaire();
        return ResponseEntity.ok(attestations);
    }



}

