package com.b17.platform.repository;

import com.b17.platform.entity.College;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CollegeRepository extends JpaRepository<College, Long> {
    Optional<College> findByEmailAndPassword(String email, String password);
}
