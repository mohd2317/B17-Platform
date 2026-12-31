package com.b17.platform.dto;

import com.b17.platform.entity.Student;

public record StudentResponse(
        Long id,
        String fullName,
        String fatherName,
        String mobile,
        String course,
        String email
) {
    public static StudentResponse from(Student s) {
        return new StudentResponse(
                s.getId(),
                s.getFullName(),
                s.getFatherName(),
                s.getMobile(),
                s.getCourse(),
                s.getEmail()
        );
    }
}
