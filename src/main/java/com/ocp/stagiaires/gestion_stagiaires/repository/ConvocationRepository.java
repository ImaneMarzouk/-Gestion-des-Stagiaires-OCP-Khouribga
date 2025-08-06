package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.Convocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConvocationRepository extends JpaRepository<Convocation, Long> {
    Optional<Convocation> findByStagiaireIdStagiaire(Long idStagiaire);
    void deleteByStagiaire_IdStagiaire(Long idStagiaire);


}

