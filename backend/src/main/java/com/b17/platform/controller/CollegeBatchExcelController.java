package com.b17.platform.controller;

import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.entity.CollegeBatchRecord;
import com.b17.platform.repository.CollegeBatchRecordRepository;
import com.b17.platform.repository.CollegeBatchRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.*;

@RestController
public class CollegeBatchExcelController {

    @Value("${b17.export.secret:}")
    private String adminSecret;

    private final CollegeBatchRepository batchRepo;
    private final CollegeBatchRecordRepository recordRepo;

    public CollegeBatchExcelController(
            CollegeBatchRepository batchRepo,
            CollegeBatchRecordRepository recordRepo) {
        this.batchRepo = batchRepo;
        this.recordRepo = recordRepo;
    }

    private boolean isAuthorized(String key) {
        return adminSecret != null && !adminSecret.isBlank() && adminSecret.equals(key);
    }

    private String cellText(DataFormatter formatter, Row row, int index) {
        if (row == null) return "";
        Cell cell = row.getCell(index);
        return cell == null ? "" : formatter.formatCellValue(cell).trim();
    }

    @PostMapping(value = "/api/admin/batches/{batchId}/upload-excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<?> uploadBatchExcel(
            @PathVariable Long batchId,
            @RequestHeader(value = "X-Admin-Key", required = false) String adminKey,
            @RequestParam("file") MultipartFile file) {
        if (!isAuthorized(adminKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Invalid admin key."));
        }
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please select an .xlsx Excel file."));
        }

        Optional<CollegeBatch> optBatch = batchRepo.findById(batchId);
        if (optBatch.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Batch not found."));
        }

        CollegeBatch batch = optBatch.get();
        Long collegeId = batch.getCollege().getId();
        DataFormatter formatter = new DataFormatter();
        List<CollegeBatchRecord> parsed = new ArrayList<>();

        try (InputStream is = file.getInputStream(); Workbook wb = new XSSFWorkbook(is)) {
            Sheet sheet = wb.getSheetAt(0);
            for (int r = 1; r <= sheet.getLastRowNum(); r++) { // Row 0 is header
                Row row = sheet.getRow(r);
                if (row == null) continue;

                String dept = cellText(formatter, row, 0);
                String studentName = cellText(formatter, row, 1);
                String fatherName = cellText(formatter, row, 2);
                String refNo = cellText(formatter, row, 3);
                String status = cellText(formatter, row, 4);

                if (dept.isBlank() && studentName.isBlank() && refNo.isBlank()) {
                    continue;
                }

                CollegeBatchRecord rec = new CollegeBatchRecord();
                rec.setBatchId(batchId);
                rec.setCollegeId(collegeId);
                rec.setDepartment(dept.isBlank() ? batch.getCourseName() : dept);
                rec.setStudentName(studentName);
                rec.setFatherName(fatherName);
                rec.setReferenceNo(refNo);
                rec.setStatus(status.isBlank() ? "COMPLETED" : status);
                parsed.add(rec);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Could not read .xlsx file. Columns must be: Department, Student Name, Father Name, Reference No, Status."
            ));
        }

        recordRepo.deleteByBatchId(batchId);
        recordRepo.saveAll(parsed);

        return ResponseEntity.ok(Map.of(
                "saved", parsed.size(),
                "message", "Uploaded " + parsed.size() + " student records to college account."
        ));
    }

    @GetMapping("/api/colleges/{collegeId}/records")
    public ResponseEntity<List<CollegeBatchRecord>> getCollegeRecords(@PathVariable Long collegeId) {
        return ResponseEntity.ok(
                recordRepo.findByCollegeIdOrderByDepartmentAscStudentNameAsc(collegeId)
        );
    }

    @GetMapping("/api/colleges/{collegeId}/records/excel")
    public ResponseEntity<byte[]> downloadCollegeRecordsExcel(@PathVariable Long collegeId) {
        List<CollegeBatchRecord> records =
                recordRepo.findByCollegeIdOrderByDepartmentAscStudentNameAsc(collegeId);

        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Department Records");
            Row header = sheet.createRow(0);
            String[] cols = {"Department", "Student Name", "Father Name", "Reference No", "Status"};
            for (int i = 0; i < cols.length; i++) {
                header.createCell(i).setCellValue(cols[i]);
            }

            int rowIdx = 1;
            for (CollegeBatchRecord rec : records) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(rec.getDepartment() == null ? "" : rec.getDepartment());
                row.createCell(1).setCellValue(rec.getStudentName() == null ? "" : rec.getStudentName());
                row.createCell(2).setCellValue(rec.getFatherName() == null ? "" : rec.getFatherName());
                row.createCell(3).setCellValue(rec.getReferenceNo() == null ? "" : rec.getReferenceNo());
                row.createCell(4).setCellValue(rec.getStatus() == null ? "" : rec.getStatus());
            }

            for (int i = 0; i < cols.length; i++) {
                sheet.autoSizeColumn(i);
            }

            wb.write(out);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=b17-college-records.xlsx")
                    .contentType(MediaType.parseMediaType(
                            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(out.toByteArray());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}