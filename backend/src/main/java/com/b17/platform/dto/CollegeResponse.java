package com.b17.platform.dto;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;

import java.util.List;

public record CollegeResponse(
        Long id,
        String institutionName,
        String institutionType,
        String udiseCode,
        String mobile,
        String email,
        List<CollegeBatch> batches
) {
    public static CollegeResponse from(College c) {
        return new CollegeResponse(
                c.getId(),
                c.getInstitutionName(),
                c.getType(),
                c.getUdiseAisheCode(),
                c.getMobile(),
                c.getEmail(),
                c.getBatches()
        );
    }
}
