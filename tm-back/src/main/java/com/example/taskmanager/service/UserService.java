package com.example.taskmanager.service;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.mapper.entity.UserMapper;
import com.example.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository repository;

    private final UserMapper userMapper;

    public ReadUserDto whoAmI(UserDetails details) {
        User user = this.repository.findByUsername(details.getUsername())
            .orElseThrow(() -> new RessourceNotFoundException("This user is unknown."));

        return this.userMapper.toDto(user);
    }
}
