package com.b17.platform.repository;

import com.b17.platform.entity.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, Long> {
    Optional<ServiceItem> findBySlug(String slug);
}
