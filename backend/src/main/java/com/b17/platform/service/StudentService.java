package com.b17.platform.service;

import org.springframework.security.crypto.password.PasswordEncoder;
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
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepo, StudentApplicationRepository appRepo,PasswordEncoder passwordEncoder) {
        this.studentRepo = studentRepo;
        this.appRepo = appRepo;
        this.passwordEncoder = passwordEncoder;
    }

    public Student register(Student student) {
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        return studentRepo.save(student);
    }

    public Optional<Student> login(String email, String password) {
        return studentRepo.findByEmail(email)
                .filter(student -> passwordEncoder.matches(password, student.getPassword()));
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
