package com.ocp.stagiaires.gestion_stagiaires.controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Affectation;
import com.ocp.stagiaires.gestion_stagiaires.model.Entite;
import com.ocp.stagiaires.gestion_stagiaires.repository.EntiteRepository;
import com.ocp.stagiaires.gestion_stagiaires.service.AffectationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/affectations")
@CrossOrigin(origins = "*") // يُفضَّل تخصيص origins حسب بيئتك
public class AffectationController {

    private final AffectationService affectationService;
    private final EntiteRepository entiteRepository; // ✅ إضافة هذا

    public AffectationController(AffectationService affectationService, EntiteRepository entiteRepository) {
        this.affectationService = affectationService;
        this.entiteRepository = entiteRepository;
    }

    // ✅ جلب جميع الـ Affectations
    @GetMapping
    public List<Affectation> getAllAffectations() {
        return affectationService.getAllAffectations();
    }

    // ✅ جلب Affectation بواسطة ID
    @GetMapping("/{id}")
    public ResponseEntity<Affectation> getAffectationById(@PathVariable Integer id) {
        return affectationService.getAffectationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ✅ تعديل createAffectation
    @PostMapping
    public ResponseEntity<?> createAffectation(@RequestBody Map<String, Object> request) {
        String nomAffectation = (String) request.get("nomAffectation");
        Integer idEntite = (Integer) request.get("idEntite");

        Entite entite = entiteRepository.findById(Long.valueOf(idEntite))
                .orElse(null);

        if (entite == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Entité non trouvée");
        }

        Affectation affectation = new Affectation();
        affectation.setNomAffectation(nomAffectation);
        affectation.setEntite(entite);

        Affectation saved = affectationService.saveAffectation(affectation);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }


    // ✅ تعديل Affectation
    @PutMapping("/{id}")
    public ResponseEntity<Affectation> updateAffectation(@PathVariable Integer id, @RequestBody Affectation affectationDetails) {
        return affectationService.getAffectationById(id)
                .map(affectation -> {
                    affectation.setNomAffectation(affectationDetails.getNomAffectation());
                    affectation.setEntite(affectationDetails.getEntite());
                    Affectation updated = affectationService.saveAffectation(affectation);
                    return ResponseEntity.ok(updated);
                }).orElse(ResponseEntity.notFound().build());
    }

    // ✅ حذف Affectation
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAffectation(@PathVariable Integer id) {
        if (affectationService.getAffectationById(id).isPresent()) {
            affectationService.deleteAffectation(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // ✅ جلب Affectations حسب Entité ID
    @GetMapping("/entite/{entiteId}")
    public List<Affectation> getByEntite(@PathVariable Integer entiteId) {
        return affectationService.getAffectationsByEntiteId(entiteId);
    }

    // ✅ جلب Affectations مجمعة حسب Entité (كما طلبتِ: Entité → لائحة Affectations)
    @GetMapping("/grouped")
    public Map<String, List<Affectation>> getAffectationsGroupedByEntite() {
        List<Affectation> all = affectationService.getAllAffectations();
        return all.stream()
                .filter(aff -> aff.getEntite() != null) // ✅ تفادي null
                .collect(Collectors.groupingBy(aff -> aff.getEntite().getNomEntite()));
    }


}
