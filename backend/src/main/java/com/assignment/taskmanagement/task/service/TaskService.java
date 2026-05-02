package com.assignment.taskmanagement.task.service;

import com.assignment.taskmanagement.exception.ResourceNotFoundException;
import com.assignment.taskmanagement.task.dto.CreateTaskRequest;
import com.assignment.taskmanagement.task.dto.TaskResponse;
import com.assignment.taskmanagement.task.dto.UpdateTaskRequest;
import com.assignment.taskmanagement.task.entity.Task;
import com.assignment.taskmanagement.task.entity.TaskStatus;
import com.assignment.taskmanagement.task.repository.TaskRepository;
import com.assignment.taskmanagement.user.entity.Role;
import com.assignment.taskmanagement.user.entity.User;
import com.assignment.taskmanagement.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;


    @Transactional
    public TaskResponse createTask(CreateTaskRequest request, String userEmail) {
        User user = getUserByEmail(userEmail);
        Task task = Task.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription() == null ? null : request.getDescription().trim())
                .status(request.getStatus() == null ? TaskStatus.TODO : request.getStatus())
                .user(user)
                .build();

        return toResponse(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksForUser(String userEmail) {
        User user = getUserByEmail(userEmail);
        return taskRepository.findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, UpdateTaskRequest request, String userEmail) {
        User user = getUserByEmail(userEmail);
        Task task = findAccessibleTask(taskId, user);

        if (request.getTitle() != null) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription().trim());
        }
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }

        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long taskId, String userEmail) {
        User user = getUserByEmail(userEmail);
        Task task = findAccessibleTask(taskId, user);
        taskRepository.delete(task);
    }

    private User getUserByEmail(String userEmail) {
        String normalizedEmail = userEmail.trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Task findAccessibleTask(Long taskId, User user) {
        if (user.getRole() == Role.ADMIN) {
            return taskRepository.findById(taskId)
                    .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        }

        return taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
    }

    private TaskResponse toResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .userId(task.getUser().getId())
                .build();
    }
}
