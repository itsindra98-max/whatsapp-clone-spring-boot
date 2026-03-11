package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final Map<String, String> otpStorage = new HashMap<>();

    // Inject our database repository
    @Autowired
    private UserRepository userRepository;

    @PostMapping("/send-otp")
    public ResponseEntity<String> sendOtp(@RequestParam String phone) {
        String otp = String.format("%04d", new Random().nextInt(10000));
        otpStorage.put(phone, otp);

        System.out.println("=========================================");
        System.out.println("SMS SENT TO " + phone + ": Your verification code is " + otp);
        System.out.println("=========================================");

        return ResponseEntity.ok("OTP sent successfully");
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Boolean> verifyOtp(@RequestParam String phone, @RequestParam String otp) {
        String storedOtp = otpStorage.get(phone);

        if (storedOtp != null && storedOtp.equals(otp)) {
            otpStorage.remove(phone); // Clear OTP cache

            // --- DATABASE LOGIC ADDED HERE ---
            // Check if the user exists in the DB
            Optional<User> existingUser = userRepository.findByPhoneNumber(phone);

            // If they are a new user, save them permanently!
            if (existingUser.isEmpty()) {
                User newUser = new User(phone);
                userRepository.save(newUser);
                System.out.println("New user registered and saved to database: " + phone);
            } else {
                System.out.println("Existing user logged back in: " + phone);
            }
            // ---------------------------------

            return ResponseEntity.ok(true);
        }
        return ResponseEntity.status(401).body(false);
    }
}