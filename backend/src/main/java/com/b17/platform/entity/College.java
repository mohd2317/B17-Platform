package com.b17.platform.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "colleges")
public class College {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String institutionName;
    private String type; // SCHOOL or COLLEGE
    private String udiseAisheCode;
    private String coordinatorName;
    private String mobile;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @OneToMany(mappedBy = "college", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<CollegeBatch> batches = new ArrayList<>();

    public College() {}

    public void addBatch(CollegeBatch batch) {
        batches.add(batch);
        batch.setCollege(this);
    }

    public Long getId() { return id; }
    public String getInstitutionName() { return institutionName; }
    public void setInstitutionName(String institutionName) { this.institutionName = institutionName; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getUdiseAisheCode() { return udiseAisheCode; }
    public void setUdiseAisheCode(String udiseAisheCode) { this.udiseAisheCode = udiseAisheCode; }
    public String getCoordinatorName() { return coordinatorName; }
    public void setCoordinatorName(String coordinatorName) { this.coordinatorName = coordinatorName; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public List<CollegeBatch> getBatches() { return batches; }
}
