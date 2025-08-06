package com.ocp.stagiaires.gestion_stagiaires.repository;

import com.ocp.stagiaires.gestion_stagiaires.model.Remuneration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RemunerationRepository extends JpaRepository<Remuneration, Long> {

    Optional<Remuneration> findByStagiaire_IdStagiaire(Long idStagiaire);

    List<Remuneration> findAllByOrderByDateCreationDesc();
    void deleteByStagiaire_IdStagiaire(Long idStagiaire);

}




