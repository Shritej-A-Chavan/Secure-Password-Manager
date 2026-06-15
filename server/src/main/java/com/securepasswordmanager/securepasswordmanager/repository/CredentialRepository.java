package com.securepasswordmanager.securepasswordmanager.repository;

import com.securepasswordmanager.securepasswordmanager.model.Credential;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CredentialRepository extends JpaRepository<Credential, Long> {
    Page<Credential> findByUserEmail(
            String email,
            Pageable pageable);

    Optional<Credential> findByIdAndUserEmail(Long id, String email);

    @Query("""
            SELECT c
            FROM Credential c
            WHERE c.user.email = :email
            AND (
                LOWER(c.site) LIKE LOWER(CONCAT('%', :search, '%'))
                OR
                LOWER(c.username) LIKE LOWER(CONCAT('%', :search, '%'))
            )
            """)
    Page<Credential> searchCredentials(@Param("email") String email, @Param("search") String search, Pageable pageable);
}
