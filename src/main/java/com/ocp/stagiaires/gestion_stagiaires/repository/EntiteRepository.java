package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.Entite;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntiteRepository extends JpaRepository<Entite, Long> {
}
