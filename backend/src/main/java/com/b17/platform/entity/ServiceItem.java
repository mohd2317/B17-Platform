package com.b17.platform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class ServiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String slug;

    private String name;
    private String category; // CORE or SUPPORTING

    @Column(length = 1000)
    private String requiredDocuments;

    public ServiceItem() {}

    public ServiceItem(String slug, String name, String category, String requiredDocuments) {
        this.slug = slug;
        this.name = name;
        this.category = category;
        this.requiredDocuments = requiredDocuments;
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getRequiredDocuments() { return requiredDocuments; }
}
