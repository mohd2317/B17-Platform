package com.b17.platform.service;

import org.springframework.security.crypto.password.PasswordEncoder;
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
    private final PasswordEncoder passwordEncoder;

    public CollegeService(CollegeRepository collegeRepo, CollegeBatchRepository batchRepo,PasswordEncoder passwordEncoder) {
        this.collegeRepo = collegeRepo;
        this.batchRepo = batchRepo;
        this.passwordEncoder = passwordEncoder;
    }

    public College register(College college) {
        college.setPassword(passwordEncoder.encode(college.getPassword()));
        return collegeRepo.save(college);
    }

    public Optional<College> login(String email, String password) {
        return collegeRepo.findByEmail(email)
                .filter(college -> passwordEncoder.matches(password, college.getPassword()));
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
