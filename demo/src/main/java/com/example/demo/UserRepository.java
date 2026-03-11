package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

// This interface automatically provides save(), findById(), findAll(), etc.
public interface UserRepository extends JpaRepository<User, Long> {

    // Custom method: Spring parses the name and writes a "SELECT * WHERE phone_number = ?" query
    Optional<User> findByPhoneNumber(String phoneNumber);
}