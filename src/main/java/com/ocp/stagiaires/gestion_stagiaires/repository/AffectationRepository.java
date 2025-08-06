package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation, Long> {
    List<Affectation> findByEntite_IdEntite(Integer idEntite);

}
