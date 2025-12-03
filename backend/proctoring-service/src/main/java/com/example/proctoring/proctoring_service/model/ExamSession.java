package com.example.proctoring.proctoring_service.model;

import java.time.LocalDateTime;

public class ExamSession {
    private String sessionId;
    private String studentId;
    private String examId;
    private SessionStatus status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    
    public enum SessionStatus {
        ACTIVE, COMPLETED, SUSPENDED
    }
    
    public ExamSession() {
    }
    
    public ExamSession(String sessionId, String studentId, String examId) {
        this.sessionId = sessionId;
        this.studentId = studentId;
        this.examId = examId;
        this.status = SessionStatus.ACTIVE;
        this.startTime = LocalDateTime.now();
    }
    
    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }
    
    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
    
    public String getStudentId() {
        return studentId;
    }
    
    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }
    
    public String getExamId() {
        return examId;
    }
    
    public void setExamId(String examId) {
        this.examId = examId;
    }
    
    public SessionStatus getStatus() {
        return status;
    }
    
    public void setStatus(SessionStatus status) {
        this.status = status;
    }
    
    public LocalDateTime getStartTime() {
        return startTime;
    }
    
    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }
    
    public LocalDateTime getEndTime() {
        return endTime;
    }
    
    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }
}
