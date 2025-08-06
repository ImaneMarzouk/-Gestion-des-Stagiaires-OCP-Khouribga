package com.ocp.stagiaires.gestion_stagiaires;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class GestionStagiairesApplication {

	public static void main(String[] args) {
		SpringApplication.run(GestionStagiairesApplication.class, args);
	}

}
