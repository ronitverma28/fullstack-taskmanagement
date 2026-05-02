package com.assignment.taskmanagement.task.dto;

import com.assignment.taskmanagement.task.entity.TaskStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private Instant createdAt;
    private Instant updatedAt;
    private Long userId;
}
