package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.AttestationStage;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.AttestationStageRepository;
import org.springframework.stereotype.Service;
import com.ocp.stagiaires.gestion_stagiaires.model.StatutStage;


import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AttestationStageService {

    private final AttestationStageRepository attestationRepo;

    public AttestationStageService(AttestationStageRepository attestationRepo) {
        this.attestationRepo = attestationRepo;
    }

    public AttestationStage save(AttestationStage attestation) {
        return attestationRepo.save(attestation);
    }

    public Optional<AttestationStage> getByStagiaire(Stagiaire stagiaire) {
        return attestationRepo.findByStagiaire(stagiaire);
    }

    public void incrementDownloadCount(AttestationStage attestation) {
        attestation.setNombreTelechargements(attestation.getNombreTelechargements() + 1);
        attestationRepo.save(attestation);
    }
    public void genererAttestationSiTerminee(Stagiaire stagiaire) {
        if (stagiaire.getStatutStage() == StatutStage.termine && !attestationRepo.existsByStagiaire(stagiaire)) {
            AttestationStage attestation = new AttestationStage();
            attestation.setStagiaire(stagiaire);
            attestation.setConvocationReçue(false);
            attestation.setRapportReçu(false);
            attestation.setFichePresenceReçue(false);
            attestation.setCopieCINReçue(false);
            attestation.setAppreciationReçue(false);
            attestation.setNombreTelechargements(0);
            attestation.setDateCreation(LocalDateTime.now());

            attestationRepo.save(attestation);
        }
    }
    public List<AttestationStage> findAllWithStagiaire() {
        return attestationRepo.findAllWithStagiaire();
    }


}
