package com.securepasswordmanager.securepasswordmanager.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.securepasswordmanager.securepasswordmanager.dto.VaultMetaDto;
import com.securepasswordmanager.securepasswordmanager.service.VaultService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/vault")
public class VaultController {
    private final VaultService vaultService;

    @PostMapping("/setup")
    public ResponseEntity<Void> setupVault(@AuthenticationPrincipal UserDetails userDetails, @RequestBody VaultMetaDto vaultSetupRequest) {
        String email = userDetails.getUsername();
        vaultService.setupVault(email, vaultSetupRequest);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/meta")
    public ResponseEntity<VaultMetaDto> getVaultMeta(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        return ResponseEntity.ok(vaultService.getVaultMeta(email));
    }
}
