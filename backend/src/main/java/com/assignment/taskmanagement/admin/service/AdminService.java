package com.assignment.taskmanagement.admin.service;

import com.assignment.taskmanagement.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

import static java.util.stream.Collectors.toList;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    public List<Map<String, Object>> findAll(){
        return userRepository.findAll().stream()
                .map(user -> Map.<String, Object>of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail()
                ))
                .collect(toList());
    }
}
