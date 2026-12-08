package com.grievance;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class GrievanceController {
    /** Public view: no email/phone, citizen name masked. */
    record PublicView(String ticketId, String title, String description, String category, String department, String priority,
                      String status, String location, String citizen, LocalDateTime createdAt, LocalDateTime updatedAt,
                      LocalDateTime dueDate, boolean overdue, List<Timeline> timeline) {
        static PublicView of(Grievance g) {
            String n = g.citizenName.isBlank() ? "?" : g.citizenName.substring(0, 1) + "***";
            return new PublicView(g.ticketId, g.title, g.description, g.category, g.department, g.priority, g.status, g.location, n,
                    g.createdAt, g.updatedAt, g.dueDate, GrievanceService.isOpen(g) && g.dueDate.isBefore(LocalDateTime.now()), g.timeline);
        }
    }

    private final GrievanceService service;
    @Value("${app.admin-key}") private String adminKey;
    public GrievanceController(GrievanceService s) { this.service = s; }

    private void auth(String key) { if (!adminKey.equals(key)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin key"); }

    @PostMapping("/classify")
    public Map<String, Object> classify(@RequestBody Map<String, String> b) { return service.classify(b.get("title"), b.get("description")); }

    @GetMapping("/categories")
    public List<String> categories() { return new ArrayList<>(GrievanceService.CATS.keySet()); }

    @PostMapping("/grievances")
    @ResponseStatus(HttpStatus.CREATED)
    public Grievance create(@Valid @RequestBody Grievance g) { return service.create(g); }

    @GetMapping("/grievances")
    public List<PublicView> list() { return service.all().stream().map(PublicView::of).collect(Collectors.toList()); }

    @GetMapping("/grievances/track/{ticket}")
    public PublicView track(@PathVariable String ticket) {
        return service.byTicket(ticket).map(PublicView::of)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No grievance found with ticket " + ticket));
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() { return service.stats(); }

    @GetMapping("/admin/grievances")
    public List<Grievance> adminList(@RequestHeader(value = "X-Admin-Key", required = false) String key) { auth(key); return service.all(); }

    @PutMapping("/admin/grievances/{id}/status")
    public Grievance setStatus(@PathVariable Long id, @RequestBody Map<String, String> b, @RequestHeader(value = "X-Admin-Key", required = false) String key) {
        auth(key); return service.updateStatus(id, b.get("status"), b.get("remark"));
    }
}

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, Object>> invalid(MethodArgumentNotValidException e) {
        Map<String, String> f = new LinkedHashMap<>();
        for (FieldError fe : e.getBindingResult().getFieldErrors()) f.put(fe.getField(), fe.getField() + " " + fe.getDefaultMessage());
        return ResponseEntity.badRequest().body(Map.of("error", "Please fix the highlighted fields", "fields", f));
    }
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, Object>> status(ResponseStatusException e) { return ResponseEntity.status(e.getStatusCode()).body(Map.of("error", e.getReason())); }
    @ExceptionHandler({IllegalArgumentException.class, NoSuchElementException.class})
    ResponseEntity<Map<String, Object>> bad(RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
}
