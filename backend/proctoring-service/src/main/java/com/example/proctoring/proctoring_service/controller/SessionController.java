package com.example.proctoring.proctoring_service.controller;

import com.example.proctoring.proctoring_service.model.ExamSession;
import com.example.proctoring.proctoring_service.service.SessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {
    
    private final SessionService sessionService;
    
    @Autowired
    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }
    
    @PostMapping("/start")
    public ResponseEntity<ExamSession> startSession(@RequestBody Map<String, String> request) {
        String studentId = request.get("studentId");
        String examId = request.get("examId");
        
        if (studentId == null || examId == null) {
            return ResponseEntity.badRequest().build();
        }
        
        ExamSession session = sessionService.createSession(studentId, examId);
        return ResponseEntity.status(HttpStatus.CREATED).body(session);
    }
    
    @GetMapping("/{sessionId}")
    public ResponseEntity<ExamSession> getSession(@PathVariable String sessionId) {
        return sessionService.getSession(sessionId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/{sessionId}/end")
    public ResponseEntity<ExamSession> endSession(@PathVariable String sessionId) {
        if (!sessionService.sessionExists(sessionId)) {
            return ResponseEntity.notFound().build();
        }
        
        ExamSession session = sessionService.endSession(sessionId);
        return ResponseEntity.ok(session);
    }
    
    @PostMapping("/{sessionId}/suspend")
    public ResponseEntity<ExamSession> suspendSession(@PathVariable String sessionId) {
        if (!sessionService.sessionExists(sessionId)) {
            return ResponseEntity.notFound().build();
        }
        
        ExamSession session = sessionService.suspendSession(sessionId);
        return ResponseEntity.ok(session);
    }
    
    @GetMapping
    public ResponseEntity<Map<String, ExamSession>> getAllSessions() {
        return ResponseEntity.ok(sessionService.getAllSessions());
    }
}
