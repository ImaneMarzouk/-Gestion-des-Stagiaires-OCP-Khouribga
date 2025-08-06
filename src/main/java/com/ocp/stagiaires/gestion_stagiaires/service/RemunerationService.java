package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.AttestationStage;
import com.ocp.stagiaires.gestion_stagiaires.model.Remuneration;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.AttestationStageRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.RemunerationRepository;
import com.ocp.stagiaires.gestion_stagiaires.repository.StagiaireRepository;
import jakarta.persistence.EntityManager; // Import EntityManager
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional; // Ensure transactional context
import java.io.IOException;
import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class RemunerationService {
    @Autowired
    StagiaireRepository stagiaireRepository;
    @Autowired
    private RemunerationRepository remunerationRepository;
    @Autowired
    private AttestationStageRepository attestationStageRepository;
    @Autowired
    private EntityManager entityManager; // Inject EntityManager

    @Transactional // Ensure this method runs within a transaction
    @Scheduled(cron = "0 * * * * ?")  // كل دقيقة، في بداية كل دقيقة
    public void verifierEtCreerRemunerationsAutomatiquement() {

        List<Stagiaire> stagiaires = stagiaireRepository.findAllByRemunerationTrue();

        for (Stagiaire stagiaire : stagiaires) {
            Optional<Remuneration> exist = remunerationRepository.findByStagiaire_IdStagiaire(stagiaire.getIdStagiaire());
            if (exist.isPresent()) {
                continue; // Déjà traité
            }

            AttestationStage attestation = attestationStageRepository.findByStagiaire(stagiaire).orElse(null);
            if (attestation == null) continue;

            // Assure-toi أن الحالة راه latest
            entityManager.refresh(attestation);

            boolean isComplete = attestation.isConvocationReçue()
                    && attestation.isRapportReçu()
                    && attestation.isFichePresenceReçue()
                    && attestation.isCopieCINReçue()
                    && attestation.isAppreciationReçue();

            if (!isComplete) {
                continue;
            }

            long mois = ChronoUnit.MONTHS.between(
                    stagiaire.getDateDebutStage(),
                    stagiaire.getDateFinStage().plusDays(1)
            );
            if (mois < 1) mois = 1;

            BigDecimal montant = stagiaire.getMontantMensuel() != null ? stagiaire.getMontantMensuel() : BigDecimal.ZERO;
            BigDecimal montantTotal = montant.multiply(BigDecimal.valueOf(mois));

            Remuneration remuneration = new Remuneration();
            remuneration.setStagiaire(stagiaire);
            remuneration.setMontantTotal(montantTotal);
            remunerationRepository.save(remuneration);
        }

    }

    public List<Remuneration> getAll() {
        return remunerationRepository.findAllByOrderByDateCreationDesc();
    }

    public void incrementerTelechargement(Long idStagiaire) {
        remunerationRepository.findByStagiaire_IdStagiaire(idStagiaire).ifPresent(rem -> {
            rem.setNombreTelechargements(rem.getNombreTelechargements() + 1);
            remunerationRepository.save(rem);
        });
    }
}