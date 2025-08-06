package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.AttestationStage;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
@Repository
public interface AttestationStageRepository extends JpaRepository<AttestationStage, Long> {
    Optional<AttestationStage> findByStagiaire(Stagiaire stagiaire);
    boolean existsByStagiaire(Stagiaire stagiaire);


    @Query("SELECT a FROM AttestationStage a JOIN FETCH a.stagiaire")
    List<AttestationStage> findAllWithStagiaire();
    void deleteByStagiaire_IdStagiaire(Long idStagiaire);







}

