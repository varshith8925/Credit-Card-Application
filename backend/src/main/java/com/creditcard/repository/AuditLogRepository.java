package com.creditcard.repository;

import com.creditcard.entity.AuditLog;
import com.creditcard.enums.AuditAction;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findByActorId(Long actorId, Pageable pageable);

    @Query(value = "select a from AuditLog a "
            + "where (:action is null or a.action = :action) "
            + "and (:entityType is null or a.entityType = :entityType) "
            + "and (:actorId is null or a.actor.id = :actorId) "
            + "and (:fromTime is null or a.timestamp >= :fromTime) "
            + "and (:toTime is null or a.timestamp < :toTime)",
            countQuery = "select count(a) from AuditLog a "
                    + "where (:action is null or a.action = :action) "
                    + "and (:entityType is null or a.entityType = :entityType) "
                    + "and (:actorId is null or a.actor.id = :actorId) "
                    + "and (:fromTime is null or a.timestamp >= :fromTime) "
                    + "and (:toTime is null or a.timestamp < :toTime)")
    Page<AuditLog> searchLogs(
            @Param("action") AuditAction action,
            @Param("entityType") String entityType,
            @Param("actorId") Long actorId,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime,
            Pageable pageable);

    Optional<AuditLog> findById(Long id);
}
