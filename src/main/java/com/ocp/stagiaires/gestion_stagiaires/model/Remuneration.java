package com.ocp.stagiaires.gestion_stagiaires.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.sql.Timestamp;

@Entity
public class Remuneration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "id_stagiaire", nullable = false, unique = true)
    private Stagiaire stagiaire;

    private BigDecimal montantTotal;

    private Integer nombreTelechargements = 0;

    private Timestamp dateCreation = new Timestamp(System.currentTimeMillis());

    // Getters & Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Stagiaire getStagiaire() {
        return stagiaire;
    }

    public void setStagiaire(Stagiaire stagiaire) {
        this.stagiaire = stagiaire;
    }

    public BigDecimal getMontantTotal() {
        return montantTotal;
    }

    public void setMontantTotal(BigDecimal montantTotal) {
        this.montantTotal = montantTotal;
    }

    public Integer getNombreTelechargements() {
        return nombreTelechargements;
    }

    public void setNombreTelechargements(Integer nombreTelechargements) {
        this.nombreTelechargements = nombreTelechargements;
    }

    public Timestamp getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(Timestamp dateCreation) {
        this.dateCreation = dateCreation;
    }
}
