package com.gc.sistem_pix.pix.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gc.sistem_pix.pix.entity.PixTransaction;

public interface PixTransactionRepository extends JpaRepository<PixTransaction, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM PixTransaction t WHERE t.idTransacao = :id")
    Optional<PixTransaction> findByIdForUpdate(@Param("id") UUID id);

    Optional<PixTransaction> findByContaOrigemIdAndIdempotencyKey(UUID accountId, UUID idempotencyKey);

    List<PixTransaction> findAllByOrderByDataHoraDesc();

    List<PixTransaction> findAllByContaOrigemIdOrContaDestinoIdOrderByDataHoraDesc(
            UUID contaOrigemId,
            UUID contaDestinoId);

    @Query("""
        SELECT t FROM PixTransaction t
        WHERE (t.contaOrigemId = :contaId OR t.contaDestinoId = :contaId)
          AND t.dataHora BETWEEN :inicio AND :fim
        ORDER BY t.dataHora DESC
        """)
    List<PixTransaction> findAllByContaIdAndPeriodo(
            @Param("contaId") UUID contaId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim);

    long countByContaOrigemIdAndDataHoraBetween(
            UUID contaOrigemId,
            LocalDateTime inicio,
            LocalDateTime fim);
}
