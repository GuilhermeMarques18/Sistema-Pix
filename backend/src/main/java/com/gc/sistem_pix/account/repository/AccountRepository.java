package com.gc.sistem_pix.account.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gc.sistem_pix.account.entity.AccountModel;

public interface AccountRepository extends JpaRepository<AccountModel, UUID> {

    interface AccountName {
        UUID getAccountId();
        String getName();
    }

    @Query(value = """
            SELECT account.id_conta_bancaria AS "accountId", usuario.nome AS name
            FROM conta_bancaria account JOIN usuario ON usuario.id_usuario = account.id_usuario
            WHERE account.id_conta_bancaria IN (:ids)
            """, nativeQuery = true)
    List<AccountName> findAccountNames(@Param("ids") Collection<UUID> ids);

    Optional<AccountModel> findByUserId(UUID userId);

    @Query("SELECT account.id FROM AccountModel account WHERE account.user.id = :userId")
    Optional<UUID> findAccountIdByUserId(@Param("userId") UUID userId);

    @Query("SELECT account.user.id FROM AccountModel account WHERE account.id = :id")
    Optional<UUID> findUserIdByAccountId(@Param("id") UUID id);

    boolean existsByUserId(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT account FROM AccountModel account WHERE account.id = :id")
    Optional<AccountModel> findByIdForUpdate(@Param("id") UUID id);
}
