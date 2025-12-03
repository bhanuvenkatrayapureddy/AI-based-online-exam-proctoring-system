package com.example.proctoring.proctoring_service.model;

import java.time.LocalDateTime;

public class ProctoringAlert {
    private String alertId;
    private String sessionId;
    private String alertType;
    private String description;
    private LocalDateTime timestamp;
    private boolean acknowledged;
    
    public ProctoringAlert() {
    }
    
    public ProctoringAlert(String alertId, String sessionId, String alertType, String description) {
        this.alertId = alertId;
        this.sessionId = sessionId;
        this.alertType = alertType;
        this.description = description;
        this.timestamp = LocalDateTime.now();
        this.acknowledged = false;
    }
    
    // Getters and Setters
    public String getAlertId() {
        return alertId;
    }
    
    public void setAlertId(String alertId) {
        this.alertId = alertId;
    }
    
    public String getSessionId() {
        return sessionId;
    }
    
    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
    
    public String getAlertType() {
        return alertType;
    }
    
    public void setAlertType(String alertType) {
        this.alertType = alertType;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public boolean isAcknowledged() {
        return acknowledged;
    }
    
    public void setAcknowledged(boolean acknowledged) {
        this.acknowledged = acknowledged;
    }
}
