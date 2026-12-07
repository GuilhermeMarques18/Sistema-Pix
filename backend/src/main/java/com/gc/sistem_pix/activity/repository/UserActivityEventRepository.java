package com.gc.sistem_pix.activity.repository;

import com.gc.sistem_pix.activity.entity.UserActivityEvent;
import com.gc.sistem_pix.activity.enums.ActivityCategory;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public interface UserActivityEventRepository extends JpaRepository<UserActivityEvent, UUID>,
        JpaSpecificationExecutor<UserActivityEvent> {

    default Page<UserActivityEvent> findHistory(
            UUID userId,
            ActivityCategory category,
            String eventType,
            Instant fromTime,
            Instant untilExclusive,
            Pageable pageable) {
        return findAll((event, query, criteria) -> {
            List<Predicate> filters = new ArrayList<>();
            filters.add(criteria.equal(event.get("userId"), userId));
            filters.add(criteria.equal(event.get("category"), category));

            Path<Instant> createdAt = event.get("createdAt");
            if (eventType != null) {
                filters.add(criteria.equal(event.get("eventType"), eventType));
            }
            if (fromTime != null) {
                filters.add(criteria.greaterThanOrEqualTo(createdAt, fromTime));
            }
            if (untilExclusive != null) {
                filters.add(criteria.lessThan(createdAt, untilExclusive));
            }

            return criteria.and(filters.toArray(Predicate[]::new));
        }, pageable);
    }
}
