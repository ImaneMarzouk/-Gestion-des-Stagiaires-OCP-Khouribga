package com.ocp.stagiaires.gestion_stagiaires.Controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Remuneration;
import com.ocp.stagiaires.gestion_stagiaires.service.RemunerationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/remunerations")

@CrossOrigin
public class RemunerationController {

    private final RemunerationService remunerationService; // final مع @RequiredArgsConstructor => يتم الحقن تلقائيا

    public RemunerationController(RemunerationService remunerationService) {
        this.remunerationService = remunerationService;
    }

    @GetMapping
    public List<Remuneration> getAllRemunerations() {
        return remunerationService.getAll();
    }

    @PostMapping("/increment/{idStagiaire}")
    public void incrementDownload(@PathVariable Long idStagiaire) {
        remunerationService.incrementerTelechargement(idStagiaire);
    }
}
