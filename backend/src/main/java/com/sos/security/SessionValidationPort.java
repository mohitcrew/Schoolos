package com.sos.security;

import java.util.UUID;

public interface SessionValidationPort {
    boolean isSessionActive(UUID tenantId, UUID sessionId);
}
