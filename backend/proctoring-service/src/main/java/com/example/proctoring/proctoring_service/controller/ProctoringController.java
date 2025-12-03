package com.example.proctoring.proctoring_service.controller;

import com.example.proctoring.proctoring_service.model.ProctoringAlert;
import com.example.proctoring.proctoring_service.model.ProctoringEvent;
import com.example.proctoring.proctoring_service.service.AlertService;
import com.example.proctoring.proctoring_service.service.ProctoringService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/proctoring")
public class ProctoringController {
    
    private final ProctoringService proctoringService;
    private final AlertService alertService;
    
    @Autowired
    public ProctoringController(ProctoringService proctoringService, AlertService alertService) {
        this.proctoringService = proctoringService;
        this.alertService = alertService;
    }
    
    @PostMapping("/events")
    public ResponseEntity<ProctoringEvent> submitEvent(@RequestBody ProctoringEvent event) {
        if (event.getSessionId() == null || event.getEventType() == null) {
            return ResponseEntity.badRequest().build();
        }
        
        ProctoringEvent recordedEvent = proctoringService.recordEvent(event);
        return ResponseEntity.status(HttpStatus.CREATED).body(recordedEvent);
    }
    
    @GetMapping("/events/{sessionId}")
    public ResponseEntity<List<ProctoringEvent>> getEvents(@PathVariable String sessionId) {
        List<ProctoringEvent> events = proctoringService.getEventsBySession(sessionId);
        return ResponseEntity.ok(events);
    }
    
    @GetMapping("/events/{sessionId}/recent")
    public ResponseEntity<List<ProctoringEvent>> getRecentEvents(
            @PathVariable String sessionId,
            @RequestParam(defaultValue = "10") int limit) {
        List<ProctoringEvent> events = proctoringService.getRecentEvents(sessionId, limit);
        return ResponseEntity.ok(events);
    }
    
    @GetMapping("/events/{sessionId}/statistics")
    public ResponseEntity<Map<ProctoringEvent.EventType, Long>> getStatistics(@PathVariable String sessionId) {
        Map<ProctoringEvent.EventType, Long> stats = proctoringService.getEventStatistics(sessionId);
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/alerts/{sessionId}")
    public ResponseEntity<List<ProctoringAlert>> getAlerts(@PathVariable String sessionId) {
        List<ProctoringAlert> alerts = alertService.getAlertsBySession(sessionId);
        return ResponseEntity.ok(alerts);
    }
    
    @GetMapping("/alerts/{sessionId}/unacknowledged")
    public ResponseEntity<List<ProctoringAlert>> getUnacknowledgedAlerts(@PathVariable String sessionId) {
        List<ProctoringAlert> alerts = alertService.getUnacknowledgedAlerts(sessionId);
        return ResponseEntity.ok(alerts);
    }
    
    @PostMapping("/alerts/{alertId}/acknowledge")
    public ResponseEntity<ProctoringAlert> acknowledgeAlert(@PathVariable String alertId) {
        ProctoringAlert alert = alertService.acknowledgeAlert(alertId);
        if (alert == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(alert);
    }
}
