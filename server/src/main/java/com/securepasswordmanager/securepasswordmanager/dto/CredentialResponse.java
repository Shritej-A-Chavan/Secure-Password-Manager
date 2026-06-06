package com.securepasswordmanager.securepasswordmanager.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class CredentialResponse {

    private Long id;
    private String site;
    private String username;
    private String password;
    private Instant updatedAt;
}