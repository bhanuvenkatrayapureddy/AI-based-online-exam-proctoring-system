package com.example.proctoring.proctoring_service.service;

import com.example.proctoring.proctoring_service.model.ProctoringEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class ProctoringService {
    private final Map<String, List<ProctoringEvent>> eventsBySession = new ConcurrentHashMap<>();
    private final AlertService alertService;
    
    @Autowired
    public ProctoringService(AlertService alertService) {
        this.alertService = alertService;
    }
    
    public ProctoringEvent recordEvent(ProctoringEvent event) {
        String eventId = UUID.randomUUID().toString();
        event.setEventId(eventId);
        
        eventsBySession.computeIfAbsent(event.getSessionId(), k -> new ArrayList<>()).add(event);
        
        // Generate alert based on event severity
        if (event.getSeverity() == ProctoringEvent.Severity.HIGH || 
            event.getSeverity() == ProctoringEvent.Severity.CRITICAL) {
            alertService.createAlert(
                event.getSessionId(), 
                event.getEventType().toString(), 
                event.getDetails()
            );
        }
        
        return event;
    }
    
    public List<ProctoringEvent> getEventsBySession(String sessionId) {
        return eventsBySession.getOrDefault(sessionId, Collections.emptyList());
    }
    
    public List<ProctoringEvent> getRecentEvents(String sessionId, int limit) {
        return eventsBySession.getOrDefault(sessionId, Collections.emptyList())
                .stream()
                .sorted(Comparator.comparing(ProctoringEvent::getTimestamp).reversed())
                .limit(limit)
                .collect(Collectors.toList());
    }
    
    public Map<ProctoringEvent.EventType, Long> getEventStatistics(String sessionId) {
        List<ProctoringEvent> events = eventsBySession.getOrDefault(sessionId, Collections.emptyList());
        return events.stream()
                .collect(Collectors.groupingBy(ProctoringEvent::getEventType, Collectors.counting()));
    }
}
