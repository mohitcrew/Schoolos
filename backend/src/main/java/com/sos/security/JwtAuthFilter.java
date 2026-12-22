package com.sos.security;

import com.sos.shared.tenant.TenantContext;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final SessionValidationPort sessionValidationPort;

    public JwtAuthFilter(JwtService jwtService, SessionValidationPort sessionValidationPort) {
        this.jwtService = jwtService;
        this.sessionValidationPort = sessionValidationPort;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                Claims claims = jwtService.parseToken(token);
                UUID tenantId = UUID.fromString(claims.get("tenantId", String.class));
                UUID userId = UUID.fromString(claims.getSubject());
                String role = claims.get("role", String.class);
                String campusStr = claims.get("campusId", String.class);
                UUID campusId = (campusStr != null && !campusStr.isBlank()) ? UUID.fromString(campusStr) : null;
                UUID sessionId = UUID.fromString(claims.get("sessionId", String.class));

                if (sessionValidationPort.isSessionActive(tenantId, sessionId)) {
                    TenantContext.set(new TenantContext.Context(tenantId, userId, role, campusId, sessionId, false));
                    var auth = new UsernamePasswordAuthenticationToken(
                            userId.toString(),
                            null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + role))
                    );
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
            filterChain.doFilter(request, response);
        } catch (Exception ex) {
            SecurityContextHolder.clearContext();
            TenantContext.clear();
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }
}
