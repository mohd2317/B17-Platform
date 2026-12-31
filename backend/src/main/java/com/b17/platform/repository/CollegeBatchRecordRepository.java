package com.b17.platform.repository;

import com.b17.platform.entity.CollegeBatchRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CollegeBatchRecordRepository extends JpaRepository<CollegeBatchRecord, Long> {
    List<CollegeBatchRecord> findByBatchIdOrderByDepartmentAscStudentNameAsc(Long batchId);
    List<CollegeBatchRecord> findByCollegeIdOrderByDepartmentAscStudentNameAsc(Long collegeId);
    void deleteByBatchId(Long batchId);
}