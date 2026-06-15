package com.securepasswordmanager.securepasswordmanager.service;

import com.securepasswordmanager.securepasswordmanager.dto.CredentialDto;
import com.securepasswordmanager.securepasswordmanager.dto.CredentialResponse;
import com.securepasswordmanager.securepasswordmanager.exception.ResourceAlreadyExistsException;
import com.securepasswordmanager.securepasswordmanager.exception.ResourceNotFoundException;
import com.securepasswordmanager.securepasswordmanager.model.Credential;
import com.securepasswordmanager.securepasswordmanager.model.User;
import com.securepasswordmanager.securepasswordmanager.repository.CredentialRepository;
import com.securepasswordmanager.securepasswordmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CredentialService {
    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;

    public CredentialDto getCredential(String email, Long id) {
        Credential credential = credentialRepository
                .findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Credential not found"));

        return new CredentialDto(
                credential.getId(),
                credential.getSite(),
                credential.getUsername(),
                credential.getPassword(),
                credential.getUpdatedAt());
    }

    public Page<CredentialResponse> getAllCredentials(String email, int page, int size, String search) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with email: " + email));

        if (!user.isVaultInitialized()) {
            throw new IllegalStateException("Vault not initialized");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by("updatedAt").descending());

        Page<Credential> credentials;

        if (search == null || search.isBlank()) {
            credentials = credentialRepository.findByUserEmail(email, pageable);
        } else {
            credentials = credentialRepository.searchCredentials(email, search.trim(), pageable);
        }

        return credentials.map(credential -> CredentialResponse.builder()
                .id(credential.getId())
                .site(credential.getSite())
                .username(credential.getUsername())
                .password(credential.getPassword())
                .updatedAt(credential.getUpdatedAt())
                .build());
    }

    public CredentialDto save(String email, CredentialDto credentialDto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with email: " + email));

        try {

            Credential newCredential = new Credential();
            newCredential.setSite(credentialDto.getSite());
            newCredential.setUsername(credentialDto.getUsername());
            newCredential.setPassword(credentialDto.getPassword());
            newCredential.setUser(user);

            Credential saved = credentialRepository.save(newCredential);

            return new CredentialDto(
                    saved.getId(),
                    saved.getSite(),
                    saved.getUsername(),
                    saved.getPassword(),
                    saved.getUpdatedAt());

        } catch (DataIntegrityViolationException e) {
            throw new ResourceAlreadyExistsException("Credential already exists for this site or url");
        }
    }

    public CredentialDto updateCredential(String email, Long id, CredentialDto credentialDto) {
        Credential credential = credentialRepository
                .findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Credential not found"));

        credential.setSite(credentialDto.getSite());
        credential.setUsername(credentialDto.getUsername());
        credential.setPassword(credentialDto.getPassword());
        Credential saved = credentialRepository.save(credential);

        return new CredentialDto(
                saved.getId(),
                saved.getSite(),
                saved.getUsername(),
                saved.getPassword(),
                saved.getUpdatedAt());
    }

    public void deleteCredential(String email, Long id) {
        Credential credential = credentialRepository
                .findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Credential not found"));

        credentialRepository.delete(credential);
    }
}
