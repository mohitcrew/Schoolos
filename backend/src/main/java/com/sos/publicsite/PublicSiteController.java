package com.sos.publicsite;

import com.sos.shared.domain.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicSiteController {

    @GetMapping("/status")
    public ApiResponse<Map<String, Object>> status() {
        return ApiResponse.success(Map.of(
                "service", "School Operating System (SOS)",
                "status", "OPERATIONAL",
                "region", "ap-south-1",
                "timestamp", Instant.now().toString()
        ));
    }

    @PostMapping("/inquiry")
    public ApiResponse<Map<String, Object>> submitInquiry(@RequestBody Map<String, Object> body) {
        return ApiResponse.success(Map.of(
                "inquiryId", UUID.randomUUID().toString(),
                "status", "RECEIVED",
                "schoolName", body.getOrDefault("schoolName", "Prospective School")
        ));
    }
}
