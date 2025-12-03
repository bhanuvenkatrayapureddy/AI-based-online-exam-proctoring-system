package com.example.proctoring.proctoring_service.model;

import java.time.LocalDateTime;

public class ProctoringEvent {
    private String eventId;
    private String sessionId;
    private EventType eventType;
    private Severity severity;
    private LocalDateTime timestamp;
    private String details;
    
    public enum EventType {
        NO_FACE_DETECTED,
        MULTIPLE_FACES_DETECTED,
        LOOKING_AWAY,
        FACE_TOO_CLOSE,
        FACE_TOO_FAR,
        SUSPICIOUS_BEHAVIOR
    }
    
    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }
    
    public ProctoringEvent() {
    }
    
    public ProctoringEvent(String eventId, String sessionId, EventType eventType, Severity severity, String details) {
        this.eventId = eventId;
        this.sessionId = sessionId;
        this.eventType = eventType;
        this.severity = severity;
        this.timestamp = LocalDateTime.now();
        this.details = details;
    }
    
    // Getters and Setters
    public String getEventId() {
        return eventId;
    }
    
    public void setEventId(String eventId) {
        this.eventId = eventId;
    }
    
    public String getSessionId() {
        return sessionId;
    }
    
    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
    
    public EventType getEventType() {
        return eventType;
    }
    
    public void setEventType(EventType eventType) {
        this.eventType = eventType;
    }
    
    public Severity getSeverity() {
        return severity;
    }
    
    public void setSeverity(Severity severity) {
        this.severity = severity;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public String getDetails() {
        return details;
    }
    
    public void setDetails(String details) {
        this.details = details;
    }
}
