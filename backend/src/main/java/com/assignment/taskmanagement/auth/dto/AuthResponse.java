package com.assignment.taskmanagement.auth.dto;

import com.assignment.taskmanagement.user.entity.Role;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private Long expiresInMs;
    private Long userId;
    private String name;
    private String email;
    private Role role;
}
