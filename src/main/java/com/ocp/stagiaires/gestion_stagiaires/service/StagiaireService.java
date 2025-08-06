package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.*;
// Importez vos dépôts pour les entités liées
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class StagiaireService {
    private final RemunerationRepository remunerationRepository;
    private final ConvocationRepository convocationRepository;
    private final AttestationStageRepository attestationStageRepository;

    @Autowired
    private AttestationStageService attestationStageService;

    @Autowired
    private StagiaireRepository stagiaireRepository;
    @Autowired
    private EcoleRepository ecoleRepository;
    @Autowired
    private AffectationRepository affectationRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private ConvocationService convocationService;

    // Constructor injection for final repositories
    @Autowired
    public StagiaireService(RemunerationRepository remunerationRepository,
                            ConvocationRepository convocationRepository,
                            AttestationStageRepository attestationStageRepository) {
        this.remunerationRepository = remunerationRepository;
        this.convocationRepository = convocationRepository;
        this.attestationStageRepository = attestationStageRepository;
    }

    public List<Stagiaire> getAllStagiaires() {
        return stagiaireRepository.findAll();
    }

    public Optional<Stagiaire> getStagiaireById(Long id) {
        return stagiaireRepository.findById(id);
    }

    @Scheduled(cron = "0 * * * * *") // كل نهار مع 1 صباحا
    @Transactional
    public void updateStatutsAutomatically() {
        List<Stagiaire> stagiaires = stagiaireRepository.findAll();
        LocalDate today = LocalDate.now();

        for (Stagiaire stagiaire : stagiaires) {
            com.ocp.stagiaires.gestion_stagiaires.model.StatutStage newStatut = calculateStatutStage(
                    stagiaire.getDateDebutStage(), stagiaire.getDateFinStage());

            if (stagiaire.getStatutStage() != newStatut) {
                stagiaire.setStatutStage(newStatut);
                stagiaireRepository.save(stagiaire);
            }
        }
    }



    private com.ocp.stagiaires.gestion_stagiaires.model.StatutStage calculateStatutStage(LocalDate dateDebutStage, LocalDate dateFinStage) {
        if (dateDebutStage == null || dateFinStage == null) {
            return com.ocp.stagiaires.gestion_stagiaires.model.StatutStage.pas_commence;
        }

        LocalDate today = LocalDate.now();

        if (today.isBefore(dateDebutStage)) {
            return com.ocp.stagiaires.gestion_stagiaires.model.StatutStage.pas_commence;
        } else if (!today.isBefore(dateDebutStage) && !today.isAfter(dateFinStage)) {
            return com.ocp.stagiaires.gestion_stagiaires.model.StatutStage.en_cours;
        } else {
            return com.ocp.stagiaires.gestion_stagiaires.model.StatutStage.termine;
        }
    }

    public Stagiaire createStagiaire(Stagiaire stagiaire) {
        // Vérifier les entités associées
        if (stagiaire.getEcole() != null && stagiaire.getEcole().getIdEcole() != null) {
            stagiaire.setEcole(ecoleRepository.findById(stagiaire.getEcole().getIdEcole())
                    .orElseThrow(() -> new RuntimeException("École non trouvée")));
        }

        if (stagiaire.getAffectation() != null && stagiaire.getAffectation().getIdAffectation() != null) {
            stagiaire.setAffectation(affectationRepository.findById(stagiaire.getAffectation().getIdAffectation())
                    .orElseThrow(() -> new RuntimeException("Affectation non trouvée")));
        }

        // Enregistrer le stagiaire
        Stagiaire savedStagiaire = stagiaireRepository.save(stagiaire);


        convocationService.creerConvocationPourStagiaire(stagiaire.getIdStagiaire());




        return savedStagiaire;
    }


    public Stagiaire updateStagiaire(Long id, Stagiaire stagiaireDetails) throws IOException {
        Stagiaire stagiaire = stagiaireRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Stagiaire non trouvé avec l'ID: " + id));

        stagiaire.setCin(stagiaireDetails.getCin());
        stagiaire.setSymboleEntite(stagiaireDetails.getSymboleEntite());
        stagiaire.setEmail(stagiaireDetails.getEmail());
        stagiaire.setNumeroTelephone(stagiaireDetails.getNumeroTelephone());
        stagiaire.setNom(stagiaireDetails.getNom());
        stagiaire.setPrenom(stagiaireDetails.getPrenom());
        stagiaire.setSexe(stagiaireDetails.getSexe());
        stagiaire.setAnneeEtude(stagiaireDetails.getAnneeEtude());
        stagiaire.setSpecialite(stagiaireDetails.getSpecialite());
        stagiaire.setDateDebutStage(stagiaireDetails.getDateDebutStage());
        stagiaire.setDateFinStage(stagiaireDetails.getDateFinStage());
        stagiaire.setParrainStage(stagiaireDetails.getParrainStage());
        stagiaire.setRemuneration(stagiaireDetails.getRemuneration());
        stagiaire.setMontantMensuel(stagiaireDetails.getMontantMensuel());
        stagiaire.setStatutStage(stagiaireDetails.getStatutStage());
        stagiaire.setTypeDeStage(stagiaireDetails.getTypeDeStage());


        if (stagiaireDetails.getEcole() != null && stagiaireDetails.getEcole().getIdEcole() != null) {
            stagiaire.setEcole(ecoleRepository.findById(stagiaireDetails.getEcole().getIdEcole())
                    .orElseThrow(() -> new RuntimeException("Ecole non trouvée avec l'ID: " + stagiaireDetails.getEcole().getIdEcole())));
        }

        if (stagiaireDetails.getAffectation() != null && stagiaireDetails.getAffectation().getIdAffectation() != null) {
            stagiaire.setAffectation(affectationRepository.findById(stagiaireDetails.getAffectation().getIdAffectation())
                    .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + stagiaireDetails.getAffectation().getIdAffectation())));
        }
        Stagiaire updatedStagiaire = stagiaireRepository.save(stagiaire);

// تحديث الـ attestation و الحفظ
        attestationStageService.genererAttestationSiTerminee(updatedStagiaire);
        attestationStageRepository.flush();  // تأكد من حفظ التغييرات في قاعدة البيانات


        return updatedStagiaire;

    }



    public List<Stagiaire> findByStatut(String statut) {
        return stagiaireRepository.findByStatutStage(statut);
    }



    @Transactional
    public boolean deleteStagiaire(Long id) {
        Optional<Stagiaire> stagiaireOpt = stagiaireRepository.findById(id);
        if (stagiaireOpt.isEmpty()) return false;

        // حذف المرتبطات أولا
        remunerationRepository.deleteByStagiaire_IdStagiaire(id);

        convocationRepository.deleteByStagiaire_IdStagiaire(id);
        attestationStageRepository.deleteByStagiaire_IdStagiaire(id);

        // حذف المتدرب
        stagiaireRepository.deleteById(id);

        return true;
    }

    public RemunerationRepository getRemunerationRepository() {
        return remunerationRepository;
    }
}