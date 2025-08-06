package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StagiaireRepository extends JpaRepository<Stagiaire, Long> {
    // Vous pouvez ajouter des méthodes de recherche personnalisées ici si nécessaire
    // Add this method to find interns by their stage status
    List<Stagiaire> findByStatutStage(String statut);
    List<Stagiaire> findAllByRemunerationTrue();


}