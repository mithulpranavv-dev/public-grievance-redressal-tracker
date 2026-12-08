package com.grievance;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Timeline {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String status;
    @Column(length = 500) public String remark;
    public LocalDateTime at;
    public Timeline() {}
    public Timeline(String status, String remark, LocalDateTime at) { this.status = status; this.remark = remark; this.at = at; }
}
