package com.b17.platform.service;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.repository.CollegeBatchRepository;
import com.b17.platform.repository.StudentApplicationRepository;
import com.b17.platform.repository.StudentRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ExportService {

    private final StudentApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final CollegeBatchRepository batchRepository;

    public ExportService(
            StudentApplicationRepository applicationRepository,
            StudentRepository studentRepository,
            CollegeBatchRepository batchRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.batchRepository = batchRepository;
    }

    public byte[] generateBackupExcel() throws IOException {
        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            CellStyle headerStyle = createHeaderStyle(workbook);

            writeStudentApplicationsSheet(workbook, headerStyle);
            writeCollegeBatchesSheet(workbook, headerStyle);

            workbook.write(out);
            return out.toByteArray();
        }
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_GREEN.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }

    private void writeStudentApplicationsSheet(Workbook workbook, CellStyle headerStyle) {
        Sheet sheet = workbook.createSheet("Student Applications");
        String[] columns = {
                "ID", "Tracking Code", "Student Name", "Email", "Mobile",
                "Course", "Service", "Form Name", "Status",
                "Registration No", "Notes", "Updated At"
        };

        Row headerRow = sheet.createRow(0);
        for (int i = 0; i < columns.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(columns[i]);
            cell.setCellStyle(headerStyle);
        }

        Map<Long, Student> studentMap = studentRepository.findAll().stream()
                .collect(Collectors.toMap(Student::getId, Function.identity(), (a, b) -> a));

        List<StudentApplication> apps = applicationRepository.findAll();
        int rowIdx = 1;
        for (StudentApplication app : apps) {
            Row row = sheet.createRow(rowIdx++);
            Student s = app.getStudentId() != null ? studentMap.get(app.getStudentId()) : null;

            row.createCell(0).setCellValue(app.getId() != null ? app.getId() : 0);
            row.createCell(1).setCellValue(safe(app.getTrackingCode()));
            row.createCell(2).setCellValue(s != null ? safe(s.getFullName()) : "");
            row.createCell(3).setCellValue(s != null ? safe(s.getEmail()) : "");
            row.createCell(4).setCellValue(s != null ? safe(s.getMobile()) : "");
            row.createCell(5).setCellValue(s != null ? safe(s.getCourse()) : "");
            row.createCell(6).setCellValue(safe(app.getServiceSlug()));
            row.createCell(7).setCellValue(safe(app.getFormName()));
            row.createCell(8).setCellValue(safe(app.getStatus()));
            row.createCell(9).setCellValue(safe(app.getRegistrationNumber()));
            row.createCell(10).setCellValue(safe(app.getNotes()));
            row.createCell(11).setCellValue(app.getUpdatedAt() != null ? app.getUpdatedAt().toString() : "");
        }

        for (int i = 0; i < columns.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void writeCollegeBatchesSheet(Workbook workbook, CellStyle headerStyle) {
        Sheet sheet = workbook.createSheet("College Batches");
        String[] columns = {
                "Batch ID", "Institution", "Type", "UDISE Code", "Email", "Mobile",
                "Service Type", "Course / Class", "Fresh / Renewal", "Session",
                "Students", "Notes"
        };

        Row headerRow = sheet.createRow(0);
        for (int i = 0; i < columns.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(columns[i]);
            cell.setCellStyle(headerStyle);
        }

        List<CollegeBatch> batches = batchRepository.findAll();
        int rowIdx = 1;
        for (CollegeBatch batch : batches) {
            Row row = sheet.createRow(rowIdx++);
            College c = batch.getCollege();

            row.createCell(0).setCellValue(batch.getId() != null ? batch.getId() : 0);
            row.createCell(1).setCellValue(c != null ? safe(c.getInstitutionName()) : "");
            row.createCell(2).setCellValue(c != null ? safe(c.getType()) : "");
            row.createCell(3).setCellValue(c != null ? safe(c.getUdiseAisheCode()) : "");
            row.createCell(4).setCellValue(c != null ? safe(c.getEmail()) : "");
            row.createCell(5).setCellValue(c != null ? safe(c.getMobile()) : "");
            row.createCell(6).setCellValue(safe(batch.getServiceType()));
            row.createCell(7).setCellValue(safe(batch.getCourseName()));
            row.createCell(8).setCellValue(safe(batch.getExtraOption()));
            row.createCell(9).setCellValue(safe(batch.getSessionYear()));
            row.createCell(10).setCellValue(batch.getStudentCount() != null ? batch.getStudentCount() : 0);
            row.createCell(11).setCellValue(safe(batch.getNotes()));
        }

        for (int i = 0; i < columns.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private String safe(String value) {
        return value != null ? value : "";
    }
}
