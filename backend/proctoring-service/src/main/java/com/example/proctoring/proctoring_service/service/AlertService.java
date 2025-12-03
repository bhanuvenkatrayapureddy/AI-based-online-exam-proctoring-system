package com.example.proctoring.proctoring_service.service;

import com.example.proctoring.proctoring_service.model.ProctoringAlert;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class AlertService {
    private final Map<String, List<ProctoringAlert>> alertsBySession = new ConcurrentHashMap<>();
    
    public ProctoringAlert createAlert(String sessionId, String alertType, String description) {
        String alertId = UUID.randomUUID().toString();
        ProctoringAlert alert = new ProctoringAlert(alertId, sessionId, alertType, description);
        
        alertsBySession.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(alert);
        
        return alert;
    }
    
    public List<ProctoringAlert> getAlertsBySession(String sessionId) {
        return alertsBySession.getOrDefault(sessionId, Collections.emptyList());
    }
    
    public List<ProctoringAlert> getUnacknowledgedAlerts(String sessionId) {
        return alertsBySession.getOrDefault(sessionId, Collections.emptyList())
                .stream()
                .filter(alert -> !alert.isAcknowledged())
                .sorted(Comparator.comparing(ProctoringAlert::getTimestamp).reversed())
                .collect(Collectors.toList());
    }
    
    public ProctoringAlert acknowledgeAlert(String alertId) {
        for (List<ProctoringAlert> alerts : alertsBySession.values()) {
            Optional<ProctoringAlert> alert = alerts.stream()
                    .filter(a -> a.getAlertId().equals(alertId))
                    .findFirst();
            if (alert.isPresent()) {
                alert.get().setAcknowledged(true);
                return alert.get();
            }
        }
        return null;
    }
}
