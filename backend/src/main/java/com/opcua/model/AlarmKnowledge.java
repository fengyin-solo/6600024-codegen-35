package com.opcua.model;

import java.util.List;

public class AlarmKnowledge {

    private String id;
    private String alarmType;
    private String alarmName;
    private String severity;
    private String description;
    private List<String> causes;
    private List<String> handlingSteps;
    private List<String> safetyNotes;
    private List<String> relatedNodeIds;
    private Long createdAt;
    private Long updatedAt;

    public AlarmKnowledge() {
    }

    public AlarmKnowledge(String id, String alarmType, String alarmName, String severity, String description,
                          List<String> causes, List<String> handlingSteps, List<String> safetyNotes,
                          List<String> relatedNodeIds) {
        this.id = id;
        this.alarmType = alarmType;
        this.alarmName = alarmName;
        this.severity = severity;
        this.description = description;
        this.causes = causes;
        this.handlingSteps = handlingSteps;
        this.safetyNotes = safetyNotes;
        this.relatedNodeIds = relatedNodeIds;
        this.createdAt = System.currentTimeMillis();
        this.updatedAt = System.currentTimeMillis();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAlarmType() {
        return alarmType;
    }

    public void setAlarmType(String alarmType) {
        this.alarmType = alarmType;
    }

    public String getAlarmName() {
        return alarmName;
    }

    public void setAlarmName(String alarmName) {
        this.alarmName = alarmName;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<String> getCauses() {
        return causes;
    }

    public void setCauses(List<String> causes) {
        this.causes = causes;
    }

    public List<String> getHandlingSteps() {
        return handlingSteps;
    }

    public void setHandlingSteps(List<String> handlingSteps) {
        this.handlingSteps = handlingSteps;
    }

    public List<String> getSafetyNotes() {
        return safetyNotes;
    }

    public void setSafetyNotes(List<String> safetyNotes) {
        this.safetyNotes = safetyNotes;
    }

    public List<String> getRelatedNodeIds() {
        return relatedNodeIds;
    }

    public void setRelatedNodeIds(List<String> relatedNodeIds) {
        this.relatedNodeIds = relatedNodeIds;
    }

    public Long getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
    }

    public Long getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Long updatedAt) {
        this.updatedAt = updatedAt;
    }
}
