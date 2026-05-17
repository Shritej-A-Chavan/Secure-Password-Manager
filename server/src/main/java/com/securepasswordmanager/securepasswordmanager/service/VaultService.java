package com.securepasswordmanager.securepasswordmanager.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.securepasswordmanager.securepasswordmanager.dto.VaultSetupRequest;
import com.securepasswordmanager.securepasswordmanager.exception.AppException;
import com.securepasswordmanager.securepasswordmanager.exception.ResourceNotFoundException;
import com.securepasswordmanager.securepasswordmanager.model.User;
import com.securepasswordmanager.securepasswordmanager.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VaultService {
    private final UserRepository userRepository;

    public void setupVault(String email, VaultSetupRequest vaultSetupRequest) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if(user.isVaultInitialized()) {
            throw new AppException("Vault already initialzied", HttpStatus.BAD_REQUEST);
        }

        user.setVaultInitialized(true);
        user.setVaultSalt(vaultSetupRequest.getVaultSalt());
        user.setVaultVerifier(vaultSetupRequest.getVaultVerifier());

        userRepository.save(user);
    }
}
