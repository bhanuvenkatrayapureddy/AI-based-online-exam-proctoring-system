package com.example.proctoring.proctoring_service.service;

import com.example.proctoring.proctoring_service.model.ExamSession;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SessionService {
    private final Map<String, ExamSession> sessions = new ConcurrentHashMap<>();
    
    public ExamSession createSession(String studentId, String examId) {
        String sessionId = UUID.randomUUID().toString();
        ExamSession session = new ExamSession(sessionId, studentId, examId);
        sessions.put(sessionId, session);
        return session;
    }
    
    public Optional<ExamSession> getSession(String sessionId) {
        return Optional.ofNullable(sessions.get(sessionId));
    }
    
    public ExamSession endSession(String sessionId) {
        ExamSession session = sessions.get(sessionId);
        if (session != null) {
            session.setStatus(ExamSession.SessionStatus.COMPLETED);
            session.setEndTime(LocalDateTime.now());
        }
        return session;
    }
    
    public ExamSession suspendSession(String sessionId) {
        ExamSession session = sessions.get(sessionId);
        if (session != null) {
            session.setStatus(ExamSession.SessionStatus.SUSPENDED);
        }
        return session;
    }
    
    public boolean sessionExists(String sessionId) {
        return sessions.containsKey(sessionId);
    }
    
    public Map<String, ExamSession> getAllSessions() {
        return sessions;
    }
}
