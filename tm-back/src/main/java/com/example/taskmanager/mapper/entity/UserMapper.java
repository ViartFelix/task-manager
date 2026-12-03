package com.example.taskmanager.mapper.entity;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public ReadUserDto toDto(User user) {
        if( null == user ) {
            return null;
        }

        return ReadUserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .build();
    }

}
