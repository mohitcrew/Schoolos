package com.sos.shared.tenant;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class TenantRlsAspect {

    @PersistenceContext
    private EntityManager entityManager;

    @Value("${sos.rls.enabled:false}")
    private boolean rlsEnabled;

    @Before("@annotation(org.springframework.transaction.annotation.Transactional) || within(@org.springframework.transaction.annotation.Transactional *)")
    public void applyPostgreSqlRlsContext() {
        if (!rlsEnabled) {
            return;
        }
        TenantContext.Context ctx = TenantContext.get();
        if (ctx == null) {
            return;
        }
        if (ctx.rlsBypass()) {
            entityManager.createNativeQuery("SELECT set_config('app.rls_bypass', 'on', true)").getSingleResult();
        } else if (ctx.tenantId() != null) {
            entityManager.createNativeQuery("SELECT set_config('app.rls_bypass', 'off', true)").getSingleResult();
            entityManager.createNativeQuery("SELECT set_config('app.current_tenant_id', :tid, true)")
                    .setParameter("tid", ctx.tenantId().toString())
                    .getSingleResult();
        }
    }
}
