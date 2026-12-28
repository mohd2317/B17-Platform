package com.b17.platform.repository;

import com.b17.platform.entity.CollegeBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CollegeBatchRepository extends JpaRepository<CollegeBatch, Long> {
    List<CollegeBatch> findByCollegeId(Long collegeId);
}
