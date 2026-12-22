package com.sos.shared.tenant;

import java.util.UUID;

public final class TenantContext {

    public record Context(
            UUID tenantId,
            UUID userId,
            String role,
            UUID campusId,
            UUID sessionId,
            boolean rlsBypass
    ) {}

    private static final ThreadLocal<Context> HOLDER = new ThreadLocal<>();

    private TenantContext() {}

    public static void set(Context context) {
        HOLDER.set(context);
    }

    public static Context get() {
        return HOLDER.get();
    }

    public static UUID requireTenantId() {
        Context ctx = HOLDER.get();
        if (ctx == null || ctx.tenantId() == null) {
            throw new IllegalStateException("TenantContext is missing tenantId");
        }
        return ctx.tenantId();
    }

    public static UUID requireUserId() {
        Context ctx = HOLDER.get();
        if (ctx == null || ctx.userId() == null) {
            throw new IllegalStateException("TenantContext is missing userId");
        }
        return ctx.userId();
    }

    public static String requireRole() {
        Context ctx = HOLDER.get();
        return ctx != null && ctx.role() != null ? ctx.role() : "";
    }

    public static void setBypass(boolean bypass) {
        Context cur = HOLDER.get();
        if (cur == null) {
            HOLDER.set(new Context(null, null, null, null, null, bypass));
        } else {
            HOLDER.set(new Context(cur.tenantId(), cur.userId(), cur.role(), cur.campusId(), cur.sessionId(), bypass));
        }
    }

    public static void clear() {
        HOLDER.remove();
    }
}
