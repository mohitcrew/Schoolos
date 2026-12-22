package com.sos.shared.domain;

import java.time.Instant;
import java.util.Map;

public record ApiResponse<T>(
        boolean ok,
        T data,
        ErrorBody error,
        Instant timestamp
) {
    public record ErrorBody(String code, String message, Map<String, Object> details) {}

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, data, null, Instant.now());
    }

    public static <T> ApiResponse<T> failure(String code, String message) {
        return new ApiResponse<>(false, null, new ErrorBody(code, message, null), Instant.now());
    }

    public static <T> ApiResponse<T> failure(String code, String message, Map<String, Object> details) {
        return new ApiResponse<>(false, null, new ErrorBody(code, message, details), Instant.now());
    }
}
