package com.ocp.stagiaires.gestion_stagiaires.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ATTESTATION_STAGE", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"id_stagiaire"})
})
public class AttestationStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne
    @JoinColumn(name = "id_stagiaire", nullable = false)
    private Stagiaire stagiaire;

    @Column(name = "convocation_reçue")
    private boolean convocationReçue;

    @Column(name = "rapport_reçu")
    private boolean rapportReçu;

    @Column(name = "fiche_presence_reçue")
    private boolean fichePresenceReçue;

    @Column(name = "copiecinreçue")
    private boolean copieCINReçue;

    @Column(name = "appreciation_reçue")
    private boolean appreciationReçue;

    @Column(name = "nombre_telechargements")
    private int nombreTelechargements;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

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

    public boolean isConvocationReçue() {
        return convocationReçue;
    }

    public void setConvocationReçue(boolean convocationReçue) {
        this.convocationReçue = convocationReçue;
    }

    public boolean isRapportReçu() {
        return rapportReçu;
    }

    public void setRapportReçu(boolean rapportReçu) {
        this.rapportReçu = rapportReçu;
    }

    public boolean isFichePresenceReçue() {
        return fichePresenceReçue;
    }

    public void setFichePresenceReçue(boolean fichePresenceReçue) {
        this.fichePresenceReçue = fichePresenceReçue;
    }

    public boolean isCopieCINReçue() {
        return copieCINReçue;
    }

    public void setCopieCINReçue(boolean copieCINReçue) {
        this.copieCINReçue = copieCINReçue;
    }

    public boolean isAppreciationReçue() {
        return appreciationReçue;
    }

    public void setAppreciationReçue(boolean appreciationReçue) {
        this.appreciationReçue = appreciationReçue;
    }

    public int getNombreTelechargements() {
        return nombreTelechargements;
    }

    public void setNombreTelechargements(int nombreTelechargements) {
        this.nombreTelechargements = nombreTelechargements;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(LocalDateTime dateCreation) {
        this.dateCreation = dateCreation;
    }

}
