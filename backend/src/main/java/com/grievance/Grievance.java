package com.grievance;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.*;

/** Public fields keep the demo compact; Hibernate and Jackson both use field access. */
@Entity
public class Grievance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String ticketId;
    @NotBlank @Size(max = 150) public String title;
    @NotBlank @Size(min = 15, max = 2000) @Column(length = 2000) public String description;
    public String category, department, priority, status;
    @NotBlank public String citizenName;
    @NotBlank @Email public String email;
    public String phone;
    @NotBlank public String location;
    public LocalDateTime createdAt, updatedAt, dueDate;
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @JoinColumn(name = "grievance_id")
    @OrderBy("at ASC")
    public List<Timeline> timeline = new ArrayList<>();
}
