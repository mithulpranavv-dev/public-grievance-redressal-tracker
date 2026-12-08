package com.grievance;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GrievanceRepository extends JpaRepository<Grievance, Long> {
    Optional<Grievance> findByTicketIdIgnoreCase(String ticketId);
}
