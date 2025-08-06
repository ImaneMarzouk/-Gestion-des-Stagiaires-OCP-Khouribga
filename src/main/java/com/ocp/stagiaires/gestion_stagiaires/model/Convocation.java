package com.ocp.stagiaires.gestion_stagiaires.model;

import jakarta.persistence.*;

import java.sql.Timestamp;
import java.time.LocalDateTime;

@Entity
public class Convocation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "id_stagiaire", nullable = false, unique = true)
    private Stagiaire stagiaire;

    private Timestamp dateCreation = new Timestamp(System.currentTimeMillis());

    private int nombreTelechargements = 0;

    // Getters et setters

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

    public Timestamp getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(Timestamp dateCreation) {
        this.dateCreation = dateCreation;
    }

    public int getNombreTelechargements() {
        return nombreTelechargements;
    }

    public void setNombreTelechargements(int nombreTelechargements) {
        this.nombreTelechargements = nombreTelechargements;
    }
}
