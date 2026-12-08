package com.grievance;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

/** Seeds the database from data/grievances.csv (pipe-delimited) on first run. */
@Component
public class DataLoader implements CommandLineRunner {
    private final GrievanceRepository repo;
    public DataLoader(GrievanceRepository repo) { this.repo = repo; }

    @Override
    public void run(String... args) throws Exception {
        if (repo.count() > 0) return;
        Random rnd = new Random(42);
        LocalDateTime now = LocalDateTime.now();
        List<Grievance> out = new ArrayList<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new ClassPathResource("data/grievances.csv").getInputStream(), StandardCharsets.UTF_8))) {
            r.readLine(); String line; int n = 1000;
            while ((line = r.readLine()) != null) {
                String[] c = line.split("\\|");
                if (c.length < 8) continue;
                Grievance g = new Grievance();
                g.title = c[0]; g.description = c[1]; g.category = c[2]; g.priority = c[3]; g.status = c[4];
                g.location = c[5]; g.citizenName = c[6];
                g.email = c[6].toLowerCase().replace(" ", ".") + "@example.com"; g.phone = "98" + (10000000 + rnd.nextInt(89999999));
                g.department = GrievanceService.deptFor(g.category);
                g.createdAt = now.minusDays(Integer.parseInt(c[7])).minusHours(rnd.nextInt(10));
                g.dueDate = g.createdAt.plusDays(GrievanceService.slaDays(g.priority));
                g.ticketId = "GRV-" + g.createdAt.getYear() + "-" + String.format("%05d", ++n);
                List<String> steps = g.status.equals("REJECTED") ? List.of("SUBMITTED", "UNDER_REVIEW", "REJECTED")
                        : GrievanceService.STATUSES.subList(0, GrievanceService.STATUSES.indexOf(g.status) + 1);
                int span = GrievanceService.slaDays(g.priority) * 24 + rnd.nextInt(36) - 8;
                LocalDateTime at = g.createdAt;
                for (int i = 0; i < steps.size(); i++) {
                    if (i > 0) at = at.plusHours(Math.max(2, span / Math.max(1, steps.size() - 1) + rnd.nextInt(6)));
                    if (at.isAfter(now)) at = now.minusHours(1 + rnd.nextInt(3));
                    g.timeline.add(new Timeline(steps.get(i), remarkFor(steps.get(i), g.department), at));
                }
                g.updatedAt = at;
                out.add(g);
            }
        }
        repo.saveAll(out);
        System.out.println("Seeded " + out.size() + " grievances.");
    }

    static String remarkFor(String s, String dept) {
        return switch (s) {
            case "SUBMITTED" -> "Grievance received and routed to " + dept + ".";
            case "UNDER_REVIEW" -> "Officer assigned; site details being verified.";
            case "IN_PROGRESS" -> "Field team dispatched and work in progress.";
            case "RESOLVED" -> "Issue fixed and verified by the department.";
            default -> "Closed: outside departmental jurisdiction or duplicate complaint.";
        };
    }
}
