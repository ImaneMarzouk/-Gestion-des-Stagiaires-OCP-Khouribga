package com.ocp.stagiaires.gestion_stagiaires.service;

import com.ocp.stagiaires.gestion_stagiaires.model.Entite;
import com.ocp.stagiaires.gestion_stagiaires.model.Stagiaire;
import com.ocp.stagiaires.gestion_stagiaires.repository.EntiteRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EntiteService {

    private final EntiteRepository entiteRepository;

    public EntiteService(EntiteRepository entiteRepository) {
        this.entiteRepository = entiteRepository;
    }

    public List<Entite> findAll() {
        return entiteRepository.findAll();
    }

    public Optional<Entite> findById(Long id) {
        return entiteRepository.findById(id);
    }

    public Entite save(Entite entite) {
        return entiteRepository.save(entite);
    }

    public void deleteById(Long id) {
        entiteRepository.deleteById(id);
    }


}
