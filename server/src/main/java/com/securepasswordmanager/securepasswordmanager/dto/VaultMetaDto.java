package com.securepasswordmanager.securepasswordmanager.dto;

import lombok.Data;

@Data
public class VaultMetaDto {
    private String vaultSalt;
    private String vaultVerifier;
}
