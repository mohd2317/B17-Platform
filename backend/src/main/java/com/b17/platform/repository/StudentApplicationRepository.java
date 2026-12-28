package com.b17.platform.repository;

import com.b17.platform.entity.StudentApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentApplicationRepository extends JpaRepository<StudentApplication, Long> {
    List<StudentApplication> findByStudentId(Long studentId);
    Optional<StudentApplication> findByTrackingCode(String trackingCode);
}
