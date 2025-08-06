package com.ocp.stagiaires.gestion_stagiaires.Controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Ecole;
import com.ocp.stagiaires.gestion_stagiaires.repository.EcoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ecoles")
@CrossOrigin("*")
public class EcoleController {

    @Autowired
    private EcoleRepository ecoleRepository;

    //
    @GetMapping
    public List<Ecole> getAllEcoles() {
        return ecoleRepository.findAll();
    }

    //
    @GetMapping("/{id}")
    public ResponseEntity<Ecole> getEcoleById(@PathVariable Long id) {
        Ecole ecole = ecoleRepository.findById(id).orElseThrow();
        return ResponseEntity.ok(ecole);
    }

    //
    @PostMapping
    public Ecole createEcole(@RequestBody Ecole ecole) {
        return ecoleRepository.save(ecole);
    }

    //
    @PutMapping("/{id}")
    public ResponseEntity<Ecole> updateEcole(@PathVariable Long id, @RequestBody Ecole ecoleDetails) {
        Ecole ecole = ecoleRepository.findById(id).orElseThrow();
        ecole.setNomEcole(ecoleDetails.getNomEcole());
        ecole.setVille(ecoleDetails.getVille());
        return ResponseEntity.ok(ecoleRepository.save(ecole));
    }

    //
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEcole(@PathVariable Long id) {
        ecoleRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

