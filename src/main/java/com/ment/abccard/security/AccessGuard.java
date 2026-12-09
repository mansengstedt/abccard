package com.ment.abccard.security;

import com.ment.abccard.domain.Player;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

/** Hjälper tjänsterna att avgöra vem som är inloggad och vad de får göra. */
@Component
public class AccessGuard {

    private static final String ROLE_ADMIN = "ROLE_ADMIN";

    /** Id för inloggad administratör, annars tomt. */
    public Optional<Long> currentAdminId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> ROLE_ADMIN.equals(a.getAuthority()));
        if (!admin) {
            return Optional.empty();
        }
        try {
            return Optional.of(Long.valueOf(auth.getName()));
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }

    public boolean isNotAdmin() {
        return currentAdminId().isEmpty();
    }

    /**
     * Barn spelar utan inloggning, men en administratörs profil (spel, inställningar, bild)
     * får bara användas av en inloggad administratör.
     */
    public void requireCanActAs(Player player) {
        if (player.isAdmin() && isNotAdmin()) {
            throw new AccessDeniedException("Administratören måste vara inloggad");
        }
    }

    public void requireAdmin() {
        if (isNotAdmin()) {
            throw new AccessDeniedException("Kräver inloggad administratör");
        }
    }
}
