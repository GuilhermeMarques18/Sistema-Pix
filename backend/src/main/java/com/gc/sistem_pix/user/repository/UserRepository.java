package com.gc.sistem_pix.user.repository;

import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gc.sistem_pix.user.entity.UserModel;

public interface UserRepository extends JpaRepository<UserModel, UUID> {

    boolean existsByEmailIgnoreCaseAndIdNot(String email, UUID id);

    boolean existsByTelefoneAndIdNot(String telefone, UUID id);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByTelefone(String telefone);

    Optional<UserModel> findByEmailIgnoreCase(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM UserModel u WHERE u.id = :id")
    Optional<UserModel> findByIdForUpdate(@Param("id") UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM UserModel u WHERE LOWER(u.email) = LOWER(:email)")
    Optional<UserModel> findByEmailForUpdate(@Param("email") String email);

}
