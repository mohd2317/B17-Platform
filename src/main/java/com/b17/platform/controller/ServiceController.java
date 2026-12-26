package com.b17.platform.controller;

import com.b17.platform.entity.ServiceItem;
import com.b17.platform.service.ServiceCatalogService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "*")
public class ServiceController {

    private final ServiceCatalogService catalogService;

    public ServiceController(ServiceCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<ServiceItem> getAllServices() {
        return catalogService.getAll();
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ServiceItem> getBySlug(@PathVariable String slug) {
        return catalogService.getBySlug(slug)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Bean
    CommandLineRunner seedServices() {
        return args -> catalogService.seedIfEmpty();
    }
}
