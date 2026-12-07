package com.gc.sistem_pix.dispute.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.gc.sistem_pix.dispute.entity.DisputeModel;
import com.gc.sistem_pix.dispute.enums.DisputeStatus;

@Repository
public interface DisputeRepository extends JpaRepository<DisputeModel, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT dispute FROM DisputeModel dispute WHERE dispute.idDisputa = :id")
    Optional<DisputeModel> findByIdForUpdate(@Param("id") UUID id);

    boolean existsByTransacaoIdTransacao(UUID idTransacao);

    Optional<DisputeModel> findByTransacaoIdTransacao(UUID idTransacao);

    List<DisputeModel> findAllByContaDestinoIdOrContaSolicitanteIdOrderByCriadoEmDesc(
            UUID contaDestinoId,
            UUID contaSolicitanteId
    );

    List<DisputeModel> findAllByStatusOrderByCriadoEmDesc(DisputeStatus status);

    List<DisputeModel> findAllByOrderByCriadoEmDesc();
}
