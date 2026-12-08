package com.ment.abccard.security;

import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AccessGuardTest {

    private final AccessGuard guard = new AccessGuard();

    @AfterEach
    void clear() {
        SecurityContextHolder.clearContext();
    }

    private static Player player(Role role) {
        Player p = new Player();
        p.setRole(role);
        return p;
    }

    private static void loginAdmin(long id) {
        SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                String.valueOf(id), null, AuthorityUtils.createAuthorityList("ROLE_ADMIN")));
    }

    @Test
    void childCanBeUsedWithoutLogin() {
        assertDoesNotThrow(() -> guard.requireCanActAs(player(Role.PLAYER)));
    }

    @Test
    void adminProfileRequiresLogin() {
        assertThrows(AccessDeniedException.class, () -> guard.requireCanActAs(player(Role.ADMIN)));
        loginAdmin(7);
        assertDoesNotThrow(() -> guard.requireCanActAs(player(Role.ADMIN)));
    }

    @Test
    void currentAdminId() {
        assertEquals(Optional.empty(), guard.currentAdminId());
        loginAdmin(42);
        assertEquals(Optional.of(42L), guard.currentAdminId());
    }

    @Test
    void requireAdmin() {
        assertThrows(AccessDeniedException.class, guard::requireAdmin);
        loginAdmin(1);
        assertDoesNotThrow(guard::requireAdmin);
    }
}
