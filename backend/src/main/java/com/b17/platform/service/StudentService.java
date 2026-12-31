package com.b17.platform.service;

import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.repository.StudentApplicationRepository;
import com.b17.platform.repository.StudentRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepo;
    private final StudentApplicationRepository appRepo;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    public StudentService(
            StudentRepository studentRepo,
            StudentApplicationRepository appRepo,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {
        this.studentRepo = studentRepo;
        this.appRepo = appRepo;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    public Student register(Student student) {
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        return studentRepo.save(student);
    }

    public Optional<Student> login(String email, String password) {
        return studentRepo.findByEmail(email)
                .filter(student -> passwordEncoder.matches(password, student.getPassword()));
    }

    public boolean resetPassword(String email, String newPassword) {
        Optional<Student> opt = studentRepo.findByEmail(email.trim().toLowerCase());
        if (opt.isEmpty()) return false;
        Student student = opt.get();
        student.setPassword(passwordEncoder.encode(newPassword));
        studentRepo.save(student);
        return true;
    }

    public StudentApplication submitApplication(StudentApplication app) {
        StudentApplication saved = appRepo.save(app);
        if (saved.getStudentId() != null) {
            studentRepo.findById(saved.getStudentId()).ifPresent(s ->
                    emailService.sendApplicationSubmitted(
                            s.getEmail(),
                            s.getFullName(),
                            saved.getFormName(),
                            saved.getTrackingCode()
                    )
            );
        }
        return saved;
    }

    public List<StudentApplication> getApplications(Long studentId) {
        return appRepo.findByStudentId(studentId);
    }

    public Optional<StudentApplication> track(String trackingCode) {
        return appRepo.findByTrackingCode(trackingCode);
    }

    public Optional<StudentApplication> updateStatus(Long id, String status, String registrationNumber) {
        return appRepo.findById(id).map(app -> {
            if (status != null && !status.isBlank()) app.setStatus(status);
            if (registrationNumber != null) app.setRegistrationNumber(registrationNumber);
            StudentApplication saved = appRepo.save(app);

            if (saved.getStudentId() != null) {
                studentRepo.findById(saved.getStudentId()).ifPresent(s ->
                        emailService.sendStatusUpdated(
                                s.getEmail(),
                                s.getFullName(),
                                saved.getFormName(),
                                saved.getTrackingCode(),
                                saved.getStatus(),
                                saved.getRegistrationNumber()
                        )
                );
            }
            return saved;
        });
    }
}
