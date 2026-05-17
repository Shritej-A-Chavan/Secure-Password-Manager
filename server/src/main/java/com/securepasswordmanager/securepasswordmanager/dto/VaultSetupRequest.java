package com.securepasswordmanager.securepasswordmanager.dto;

import lombok.Data;

@Data
public class VaultSetupRequest {
    private String vaultSalt;
    private String vaultVerifier;
}
