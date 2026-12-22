package com.sos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableAspectJAutoProxy
@EnableJpaRepositories(considerNestedRepositories = true)
public class SchoolOsApplication {
    public static void main(String[] args) {
        SpringApplication.run(SchoolOsApplication.class, args);
    }
}
