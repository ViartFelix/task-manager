package com.example.taskmanager.service;

import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class UserAuthService implements UserDetailsService {

    private final UserRepository repository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User foundUser = this.repository
                .findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("The user with the username \"" + username + "\" does not exist."));

        return this.toUserDetails(foundUser);
    }

    public UserDetails loadUserById(Integer id) throws UsernameNotFoundException {
        User foundUser = this.repository
                .findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("The user with the ID #" + id + " does not exist."));

        return this.toUserDetails(foundUser);
    }

    private UserDetails toUserDetails(User user) {
        org.springframework.security.core.userdetails.User.UserBuilder builder = org.springframework.security.core.userdetails.User.builder();

        builder.username(user.getUsername());
        builder.password(user.getPassword());
        builder.authorities(new ArrayList<>());

        return builder.build();
    }
}