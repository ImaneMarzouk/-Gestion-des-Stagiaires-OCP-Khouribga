package com.ocp.stagiaires.gestion_stagiaires.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;


// Assurez-vous que ces entités existent dans votre projet Spring Boot


@Entity
@Table(name = "STAGIAIRE")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Stagiaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_stagiaire")
    private Long idStagiaire;

    @Column(name = "cin", nullable = false, length = 20)
    private String cin;

    @Column(name = "symbole_entite", length = 100) // كان nullable = false، درناه اختياري
    private String symboleEntite;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "numero_telephone", length = 20)
    private String numeroTelephone;


    @Column(name = "nom", nullable = false, length = 100)
    private String nom;

    @Column(name = "prenom", nullable = false, length = 100)
    private String prenom;




    @Enumerated(EnumType.STRING)
    @Column(name = "sexe", nullable = false)
    private com.ocp.stagiaires.model.Sexe sexe;

    @Column(name = "annee_etude", nullable = false, length = 50)
    private String anneeEtude;

    @Column(name = "specialite", nullable = false, length = 200)
    private String specialite;

    @Column(name = "date_debut_stage", nullable = false)
    private LocalDate dateDebutStage;

    @Column(name = "date_fin_stage", nullable = false)
    private LocalDate dateFinStage;

    @Column(name = "parrain_stage", length = 200)
    private String parrainStage;

    @Column(name = "remuneration")
    private Boolean remuneration = false;

    @Column(name = "montant_mensuel", precision = 10, scale = 2)
    private BigDecimal montantMensuel;

    @Column(name = "date_enregistrement", columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime dateEnregistrement;

    @Enumerated(EnumType.STRING)
    @Column(name = "statut_stage")
    private com.ocp.stagiaires.gestion_stagiaires.model.StatutStage statutStage = com.ocp.stagiaires.gestion_stagiaires.model.StatutStage.pas_commence;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ecole", nullable = false)
    @JsonIgnoreProperties({"stagiaires"}) // تجاهل العلاقة العكسية إن وجدت
    private Ecole ecole; // Assurez-vous que l'entité Ecole est correctement importée et définie

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idAffectation", nullable = false)
    @JsonIgnoreProperties({"stagiaires"})
    private Affectation affectation; // Assurez-vous que l'entité Affectation est correctement importée et définie

    public Stagiaire() {
        this.dateEnregistrement = LocalDateTime.now();
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "type_stage", nullable = false)
    private TypeStage typeDeStage;


    // --- Getters et Setters pour tous les champs ---

    public Long getIdStagiaire() { return idStagiaire; }
    public void setIdStagiaire(Long idStagiaire) { this.idStagiaire = idStagiaire; }
    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }
    public String getSymboleEntite() {
        return symboleEntite;
    }

    public void setSymboleEntite(String symboleEntite) {
        this.symboleEntite = symboleEntite;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNumeroTelephone() {
        return numeroTelephone;
    }

    public void setNumeroTelephone(String numeroTelephone) {
        this.numeroTelephone = numeroTelephone;
    }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public com.ocp.stagiaires.model.Sexe getSexe() { return sexe; }
    public void setSexe(com.ocp.stagiaires.model.Sexe sexe) { this.sexe = sexe; }
    public String getAnneeEtude() { return anneeEtude; }
    public void setAnneeEtude(String anneeEtude) { this.anneeEtude = anneeEtude; }
    public String getSpecialite() { return specialite; }
    public void setSpecialite(String specialite) { this.specialite = specialite; }
    public LocalDate getDateDebutStage() { return dateDebutStage; }
    public void setDateDebutStage(LocalDate dateDebutStage) { this.dateDebutStage = dateDebutStage; }
    public LocalDate getDateFinStage() { return dateFinStage; }
    public void setDateFinStage(LocalDate dateFinStage) { this.dateFinStage = dateFinStage; }
    public String getParrainStage() { return parrainStage; }
    public void setParrainStage(String parrainStage) { this.parrainStage = parrainStage; }
    public Boolean getRemuneration() { return remuneration; }
    public void setRemuneration(Boolean remuneration) { this.remuneration = remuneration; }
    public BigDecimal getMontantMensuel() { return montantMensuel; }
    public void setMontantMensuel(BigDecimal montantMensuel) { this.montantMensuel = montantMensuel; }
    public LocalDateTime getDateEnregistrement() { return dateEnregistrement; }
    public void setDateEnregistrement(LocalDateTime dateEnregistrement) { this.dateEnregistrement = dateEnregistrement; }
    public StatutStage getStatutStage() {
        return statutStage;
    }


    public void setStatutStage(com.ocp.stagiaires.gestion_stagiaires.model.StatutStage statutStage) { this.statutStage = statutStage; }
    public Ecole getEcole() { return ecole; }
    public void setEcole(Ecole ecole) { this.ecole = ecole; }
    public Affectation getAffectation() { return affectation; }
    public void setAffectation(Affectation affectation) { this.affectation = affectation; }

    public TypeStage getTypeDeStage() {
        return typeDeStage;
    }

    public void setTypeDeStage(TypeStage typeDeStage) {
        this.typeDeStage = typeDeStage;
    }



}