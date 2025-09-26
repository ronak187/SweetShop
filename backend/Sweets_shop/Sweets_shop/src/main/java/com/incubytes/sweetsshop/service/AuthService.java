package com.incubytes.sweetsshop.service;

import com.incubytes.sweetsshop.dto.LoginRequest;
import com.incubytes.sweetsshop.model.User;
import com.incubytes.sweetsshop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private AuthenticationManager authenticationManager;

    public User registerUser(User user) {
        // ... your existing registration code
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("ROLE_USER");
        return userRepository.save(user);
    }

    // ADD THIS NEW METHOD
    public String loginUser(LoginRequest loginRequest) {
        // This part authenticates the user
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        // This is the new, important part: we get the full user details
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        // Now we generate the token using the full details, not just the email
        return jwtService.generateToken(userDetails);
    }
}
