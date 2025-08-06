package com.ocp.stagiaires.gestion_stagiaires.Controller;

import com.ocp.stagiaires.gestion_stagiaires.model.Utilisateur;
import com.ocp.stagiaires.gestion_stagiaires.repository.UtilisateurRepository;
import com.ocp.stagiaires.gestion_stagiaires.service.UtilisateurService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin("*")
public class UtilisateurController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private UtilisateurService utilisateurService;  // إضافة
    @Autowired
    private PasswordEncoder passwordEncoder;


    @GetMapping
    public List<Utilisateur> getAllUtilisateurs() {
        // استدعاء الدالة في service لجلب المستخدمين
        return utilisateurService.getAll();
    }

    // حذف مستخدم
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUtilisateur(@PathVariable Long id) {
        utilisateurRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // جلب مستخدم ب id
    @GetMapping("/{id}")
    public ResponseEntity<Utilisateur> getUtilisateurById(@PathVariable Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id).orElseThrow();
        return ResponseEntity.ok(utilisateur);
    }

    // تعديل مستخدم
    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> updateUtilisateur(@PathVariable Long id, @RequestBody Utilisateur utilisateurDetails) {
        Utilisateur utilisateur = utilisateurRepository.findById(id).orElseThrow();
        utilisateur.setNom(utilisateurDetails.getNom());
        utilisateur.setPrenom(utilisateurDetails.getPrenom());
        utilisateur.setEmail(utilisateurDetails.getEmail());
        utilisateur.setTypeUtilisateur(utilisateurDetails.getTypeUtilisateur());

        // تحديث كلمة السر فقط إذا تم تغييرها
        if (utilisateurDetails.getMotDePasse() != null && !utilisateurDetails.getMotDePasse().isEmpty()) {
            utilisateur.setMotDePasse(passwordEncoder.encode(utilisateurDetails.getMotDePasse()));

            utilisateur.setMotDePasse(passwordEncoder.encode(utilisateurDetails.getMotDePasse()));
        }

        return ResponseEntity.ok(utilisateurRepository.save(utilisateur));
    }


}
