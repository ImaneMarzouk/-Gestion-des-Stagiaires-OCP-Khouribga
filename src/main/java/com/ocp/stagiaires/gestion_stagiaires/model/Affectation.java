package com.ocp.stagiaires.gestion_stagiaires.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Affectation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long idAffectation;


    private String nomAffectation;

    @ManyToOne
    @JoinColumn(name = "id_entite")
    private Entite entite;

    public Long getIdAffectation() {
        return idAffectation;
    }

    public void setIdAffectation(Long idAffectation) {
        this.idAffectation = idAffectation;
    }

    public String getNomAffectation() {
        return nomAffectation;
    }

    public void setNomAffectation(String nomAffectation) {
        this.nomAffectation = nomAffectation;
    }

    public Entite getEntite() {
        return entite;
    }

    public void setEntite(Entite entite) {
        this.entite = entite;
    }

    public Long getIdEntite() {
        return entite != null ? entite.getIdEntite() : null;
    }

}
