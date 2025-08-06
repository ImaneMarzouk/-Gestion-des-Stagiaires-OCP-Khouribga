package com.ocp.stagiaires.gestion_stagiaires.controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Entite;
import com.ocp.stagiaires.gestion_stagiaires.service.EntiteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/entites")
@CrossOrigin(origins = "*")  // إذا تحتاج السماح لـ React app مثلاً
public class EntiteController {

    private final EntiteService entiteService;

    public EntiteController(EntiteService entiteService) {
        this.entiteService = entiteService;
    }

    // GET - كل الـ Entités
    @GetMapping
    public List<Entite> getAllEntites() {
        return entiteService.findAll();
    }

    // GET - Entité حسب الـ ID
    @GetMapping("/{id}")
    public ResponseEntity<Entite> getEntiteById(@PathVariable Long id) {
        return entiteService.findById(id)
                .map(entite -> ResponseEntity.ok(entite))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST - إضافة Entité جديدة
    @PostMapping
    public ResponseEntity<Entite> createEntite(@RequestBody Entite entite) {
        Entite saved = entiteService.save(entite);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    // PUT - تعديل Entité موجودة
    @PutMapping("/{id}")
    public ResponseEntity<Entite> updateEntite(@PathVariable Long id, @RequestBody Entite entiteDetails) {
        return entiteService.findById(id).map(entite -> {
            entite.setNomEntite(entiteDetails.getNomEntite());
            // يمكن تعديل أي حقل آخر هنا إذا كان موجود
            Entite updated = entiteService.save(entite);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE - حذف Entité
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntite(@PathVariable Long id) {
        if (entiteService.findById(id).isPresent()) {
            entiteService.deleteById(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}

