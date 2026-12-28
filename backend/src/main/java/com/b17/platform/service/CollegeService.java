package com.b17.platform.service;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.repository.CollegeBatchRepository;
import com.b17.platform.repository.CollegeRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CollegeService {

    private final CollegeRepository collegeRepo;
    private final CollegeBatchRepository batchRepo;

    public CollegeService(CollegeRepository collegeRepo, CollegeBatchRepository batchRepo) {
        this.collegeRepo = collegeRepo;
        this.batchRepo = batchRepo;
    }

    public College register(College college) {
        return collegeRepo.save(college);
    }

    public Optional<College> login(String email, String password) {
        return collegeRepo.findByEmailAndPassword(email, password);
    }

    public Optional<College> getById(Long collegeId) {
        return collegeRepo.findById(collegeId);
    }

    public Optional<CollegeBatch> addBatch(Long collegeId, CollegeBatch batch) {
        return collegeRepo.findById(collegeId).map(college -> {
            batch.setCollege(college);
            return batchRepo.save(batch);
        });
    }

    public List<CollegeBatch> getBatches(Long collegeId) {
        return batchRepo.findByCollegeId(collegeId);
    }
}
