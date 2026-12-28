package com.b17.platform.service;

import com.b17.platform.entity.ServiceItem;
import com.b17.platform.repository.ServiceItemRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ServiceCatalogService {

    private final ServiceItemRepository serviceRepo;

    public ServiceCatalogService(ServiceItemRepository serviceRepo) {
        this.serviceRepo = serviceRepo;
    }

    public List<ServiceItem> getAll() {
        return serviceRepo.findAll();
    }

    public Optional<ServiceItem> getBySlug(String slug) {
        return serviceRepo.findBySlug(slug);
    }

    public void seedIfEmpty() {
        if (serviceRepo.count() == 0) {
            serviceRepo.saveAll(List.of(
                    new ServiceItem("admission", "Admission Form", "CORE",
                            "10th Marksheet, 12th Marksheet, TC/Migration, Aadhaar Card, Passport Photos, Signature"),
                    new ServiceItem("exam", "Exam Form", "CORE",
                            "Previous Semester Marksheet, University Registration No / Roll No, Aadhaar Card, Photo"),
                    new ServiceItem("scholarship", "Scholarship Form", "CORE",
                            "Income Certificate, Caste Certificate, Domicile Certificate, Bank Passbook, Fee Receipt, Marksheet"),
                    new ServiceItem("bank-account", "Bank A/c", "SUPPORTING",
                            "Aadhaar Card, PAN Card (if available), Passport Photos, Mobile linked to Aadhaar"),
                    new ServiceItem("income-cert", "Income Certificate", "SUPPORTING",
                            "Aadhaar Card, Ration Card / Address Proof, Self-Declaration Form, Photo"),
                    new ServiceItem("caste-cert", "Caste Certificate", "SUPPORTING",
                            "Aadhaar Card, Family Caste Proof / Ration Card, Self-Declaration Form, Photo"),
                    new ServiceItem("domicile-cert", "Domicile Certificate", "SUPPORTING",
                            "Aadhaar Card, Residence Proof, School/College Bonafide or Marksheet, Photo")
            ));
        }
    }
}
