package com.example.taskmanager.controller;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping(value = "/user", produces = "application/json")
@RequiredArgsConstructor
public class UserController {

    private final UserService service;

    @GetMapping(value = "/whoami")
    public ResponseEntity<ReadUserDto> whoami(@AuthenticationPrincipal UserDetails current) {
        try {
            ReadUserDto response = this.service.whoAmI(current);

            return ResponseEntity.status(HttpStatus.OK).body(response);
        } catch (RessourceNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This user is unknown.");
        }
    }
}
