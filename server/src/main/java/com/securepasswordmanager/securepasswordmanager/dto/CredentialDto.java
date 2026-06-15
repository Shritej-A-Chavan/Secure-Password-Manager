package com.securepasswordmanager.securepasswordmanager.dto;

import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CredentialDto {
    private Long id;
    private String site;
    private String username;
    private String password;
    private Instant updatedAt;
}
