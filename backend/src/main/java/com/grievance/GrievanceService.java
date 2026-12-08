package com.grievance;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GrievanceService {
    public static final List<String> STATUSES = List.of("SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "REJECTED");
    record Cat(String dept, List<String> kw) {}
    static final Map<String, Cat> CATS = new LinkedHashMap<>();
    static {
        CATS.put("Water Supply", new Cat("Water Board", List.of("water", "pipe", "tap", "tanker", "borewell", "drinking", "supply", "leak")));
        CATS.put("Roads & Infrastructure", new Cat("Public Works Department", List.of("road", "pothole", "bridge", "footpath", "pavement", "speed breaker", "streetlight", "street light", "construction")));
        CATS.put("Electricity", new Cat("Electricity Board", List.of("power", "electric", "transformer", "voltage", "meter", "outage", "live wire", "current bill")));
        CATS.put("Sanitation & Waste", new Cat("Municipal Sanitation", List.of("garbage", "waste", "sewage", "drain", "sewer", "dustbin", "mosquito", "stink", "dump")));
        CATS.put("Public Safety", new Cat("Police Department", List.of("theft", "robbery", "harass", "crime", "unsafe", "drunk", "eve teasing", "assault", "illegal")));
        CATS.put("Healthcare", new Cat("Health Department", List.of("hospital", "doctor", "medicine", "clinic", "ambulance", "nurse", "patient", "vaccination")));
        CATS.put("Education", new Cat("Education Department", List.of("school", "teacher", "college", "scholarship", "exam", "student", "classroom", "midday meal")));
        CATS.put("Transport", new Cat("Transport Department", List.of("bus", "driver", "ticket", "route", "auto", "metro", "license", "traffic", "fare")));
        CATS.put("Revenue & Documents", new Cat("Revenue Department", List.of("certificate", "patta", "land", "ration", "aadhaar", "pension", "registration", "tax", "document")));
    }
    static final List<String> CRIT = List.of("fire", "electrocut", "accident", "collapse", "flood", "emergency", "death", "live wire", "gas leak", "drowning");
    static final List<String> HIGH = List.of("contaminated", "overflow", "no water", "power cut", "outage", "unsafe", "danger", "harass", "for days", "since last week", "sick", "pothole", "open manhole");
    static final List<String> LOW = List.of("request", "suggest", "renewal", "information", "delay in certificate");

    private final GrievanceRepository repo;
    public GrievanceService(GrievanceRepository repo) { this.repo = repo; }

    static boolean has(String t, List<String> words) { return words.stream().anyMatch(t::contains); }
    public static int slaDays(String p) { return switch (p) { case "CRITICAL" -> 1; case "HIGH" -> 3; case "LOW" -> 14; default -> 7; }; }
    public static String deptFor(String cat) { Cat c = CATS.get(cat); return c == null ? "General Administration" : c.dept(); }

    /** Keyword-scoring classifier: picks category, department, priority, SLA and a confidence score. */
    public Map<String, Object> classify(String title, String desc) {
        String t = ((title == null ? "" : title) + " " + (desc == null ? "" : desc)).toLowerCase();
        String best = "Other"; int bs = 0, total = 0;
        for (var e : CATS.entrySet()) {
            int s = 0; for (String k : e.getValue().kw()) if (t.contains(k)) s++;
            total += s; if (s > bs) { bs = s; best = e.getKey(); }
        }
        String pr = has(t, CRIT) ? "CRITICAL" : has(t, HIGH) ? "HIGH" : has(t, LOW) ? "LOW" : "MEDIUM";
        int conf = bs == 0 ? 0 : (int) Math.round(100.0 * bs / total * Math.min(1.0, 0.5 + bs * 0.2));
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("category", best); m.put("department", deptFor(best)); m.put("priority", pr);
        m.put("slaDays", slaDays(pr)); m.put("confidence", conf);
        return m;
    }

    @Transactional
    public Grievance create(Grievance g) {
        Map<String, Object> c = classify(g.title, g.description);
        if (g.category == null || g.category.isBlank()) g.category = (String) c.get("category");
        g.department = deptFor(g.category);
        g.priority = (String) c.get("priority");
        g.id = null; g.status = "SUBMITTED";
        LocalDateTime now = LocalDateTime.now();
        g.createdAt = now; g.updatedAt = now; g.dueDate = now.plusDays(slaDays(g.priority));
        g.ticketId = "GRV-" + now.getYear() + "-" + String.format("%05d", repo.count() + 1001);
        g.timeline = new ArrayList<>(List.of(new Timeline("SUBMITTED", "Grievance received and routed to " + g.department + ".", now)));
        return repo.save(g);
    }

    @Transactional
    public Grievance updateStatus(Long id, String status, String remark) {
        if (!STATUSES.contains(status)) throw new IllegalArgumentException("Invalid status: " + status);
        Grievance g = repo.findById(id).orElseThrow(() -> new NoSuchElementException("Grievance not found"));
        g.status = status; g.updatedAt = LocalDateTime.now();
        g.timeline.add(new Timeline(status, remark == null || remark.isBlank() ? "Status changed to " + status : remark, g.updatedAt));
        return repo.save(g);
    }

    public List<Grievance> all() { return repo.findAll(Sort.by(Sort.Direction.DESC, "createdAt")); }
    public Optional<Grievance> byTicket(String t) { return repo.findByTicketIdIgnoreCase(t.trim()); }
    public static boolean isOpen(Grievance g) { return !g.status.equals("RESOLVED") && !g.status.equals("REJECTED"); }

    public Map<String, Object> stats() {
        List<Grievance> all = repo.findAll(); LocalDateTime now = LocalDateTime.now();
        var resolved = all.stream().filter(g -> g.status.equals("RESOLVED")).toList();
        double avg = resolved.stream().mapToDouble(g -> Duration.between(g.createdAt, g.updatedAt).toHours() / 24.0).average().orElse(0);
        long onTime = resolved.stream().filter(g -> !g.updatedAt.isAfter(g.dueDate)).count();
        DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy-MM");
        Map<String, Long> monthly = new TreeMap<>();
        for (int i = 5; i >= 0; i--) monthly.put(YearMonth.now().minusMonths(i).format(f), 0L);
        all.forEach(g -> monthly.computeIfPresent(g.createdAt.format(f), (k, v) -> v + 1));
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("total", all.size()); m.put("resolved", resolved.size());
        m.put("open", all.stream().filter(GrievanceService::isOpen).count());
        m.put("overdue", all.stream().filter(g -> isOpen(g) && g.dueDate.isBefore(now)).count());
        m.put("resolutionRate", all.isEmpty() ? 0 : Math.round(100.0 * resolved.size() / all.size()));
        m.put("onTimeRate", resolved.isEmpty() ? 0 : Math.round(100.0 * onTime / resolved.size()));
        m.put("avgResolutionDays", Math.round(avg * 10) / 10.0);
        m.put("byStatus", all.stream().collect(Collectors.groupingBy(g -> g.status, TreeMap::new, Collectors.counting())));
        m.put("byCategory", all.stream().collect(Collectors.groupingBy(g -> g.category, TreeMap::new, Collectors.counting())));
        m.put("byPriority", all.stream().collect(Collectors.groupingBy(g -> g.priority, TreeMap::new, Collectors.counting())));
        m.put("monthly", monthly);
        return m;
    }
}
