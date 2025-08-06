package com.ocp.stagiaires.gestion_stagiaires.controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Convocation;
import com.ocp.stagiaires.gestion_stagiaires.model.Entite;
import com.ocp.stagiaires.gestion_stagiaires.service.ConvocationService;
import com.ocp.stagiaires.gestion_stagiaires.service.EntiteService;
import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/convocations")
@CrossOrigin
public class ConvocationController {

    private final ConvocationService convocationService;

    public ConvocationController(ConvocationService convocationService) {
        this.convocationService = convocationService;
    }

    @GetMapping
    public List<Convocation> getAllConvocations() {
        return convocationService.getAll();
    }

    @PostMapping("/{id}/telecharger")
    public ResponseEntity<Void> incrementerTelechargement(@PathVariable Long id) {
        convocationService.incrementerTelechargements(id);
        return ResponseEntity.ok().build();
    }
}
