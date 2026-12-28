package com.b17.platform.service;

import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.repository.StudentApplicationRepository;
import com.b17.platform.repository.StudentRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepo;
    private final StudentApplicationRepository appRepo;

    public StudentService(StudentRepository studentRepo, StudentApplicationRepository appRepo) {
        this.studentRepo = studentRepo;
        this.appRepo = appRepo;
    }

    public Student register(Student student) {
        return studentRepo.save(student);
    }

    public Optional<Student> login(String email, String password) {
        return studentRepo.findByEmailAndPassword(email, password);
    }

    public StudentApplication submitApplication(StudentApplication app) {
        return appRepo.save(app);
    }

    public List<StudentApplication> getApplications(Long studentId) {
        return appRepo.findByStudentId(studentId);
    }

    public Optional<StudentApplication> track(String trackingCode) {
        return appRepo.findByTrackingCode(trackingCode);
    }

    public Optional<StudentApplication> updateStatus(Long id, String status, String registrationNumber) {
        return appRepo.findById(id).map(app -> {
            if (status != null) app.setStatus(status);
            if (registrationNumber != null) app.setRegistrationNumber(registrationNumber);
            return appRepo.save(app);
        });
    }
}
