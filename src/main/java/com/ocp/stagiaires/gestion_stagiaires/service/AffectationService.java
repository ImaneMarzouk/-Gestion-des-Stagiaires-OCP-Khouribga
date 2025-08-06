package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.Affectation;
import com.ocp.stagiaires.gestion_stagiaires.repository.AffectationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AffectationService {

    private final AffectationRepository affectationRepository;

    public AffectationService(AffectationRepository affectationRepository) {
        this.affectationRepository = affectationRepository;
    }

    public List<Affectation> getAllAffectations() {
        return affectationRepository.findAll();
    }

    public Optional<Affectation> getAffectationById(Integer id) {
        return affectationRepository.findById(Long.valueOf(id));

    }

    public Affectation saveAffectation(Affectation affectation) {
        return affectationRepository.save(affectation);
    }

    public void deleteAffectation(Integer id) {
        affectationRepository.deleteById(Long.valueOf(id));
    }

    // إذا بغيت تجيب جميع Affectations ديال Entite معينة
    public List<Affectation> getAffectationsByEntiteId(Integer entiteId) {
        return affectationRepository.findByEntite_IdEntite(entiteId);
    }
}
