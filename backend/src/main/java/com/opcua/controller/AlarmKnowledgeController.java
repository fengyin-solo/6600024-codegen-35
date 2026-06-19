package com.opcua.controller;

import com.opcua.model.AlarmKnowledge;
import com.opcua.service.AlarmKnowledgeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alarm-knowledge")
@CrossOrigin(origins = "*")
public class AlarmKnowledgeController {

    private final AlarmKnowledgeService alarmKnowledgeService;

    public AlarmKnowledgeController(AlarmKnowledgeService alarmKnowledgeService) {
        this.alarmKnowledgeService = alarmKnowledgeService;
    }

    @GetMapping
    public ResponseEntity<List<AlarmKnowledge>> getAll(
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String alarmType) {
        List<AlarmKnowledge> result;
        if (severity != null && !severity.isEmpty()) {
            result = alarmKnowledgeService.getBySeverity(severity);
        } else if (alarmType != null && !alarmType.isEmpty()) {
            result = alarmKnowledgeService.getByAlarmType(alarmType)
                    .map(List::of)
                    .orElse(List.of());
        } else {
            result = alarmKnowledgeService.getAll();
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlarmKnowledge> getById(@PathVariable String id) {
        return alarmKnowledgeService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/node/{nodeId}")
    public ResponseEntity<AlarmKnowledge> getByNodeId(@PathVariable String nodeId) {
        return alarmKnowledgeService.getByNodeId(nodeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<AlarmKnowledge> create(@RequestBody AlarmKnowledge knowledge) {
        AlarmKnowledge created = alarmKnowledgeService.create(knowledge);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlarmKnowledge> update(
            @PathVariable String id,
            @RequestBody AlarmKnowledge knowledge) {
        return alarmKnowledgeService.update(id, knowledge)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable String id) {
        boolean deleted = alarmKnowledgeService.delete(id);
        return ResponseEntity.ok(Map.of(
                "success", deleted,
                "id", id
        ));
    }
}
