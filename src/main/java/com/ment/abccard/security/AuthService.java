package com.ment.abccard.security;

import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.service.UnauthorizedException;
import com.ment.abccard.web.dto.PlayerDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Slf4j
@Service
public class AuthService {

    private static final String WRONG_CREDENTIALS = "Fel lösenord";

    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final SecurityContextRepository securityContextRepository;
    private final PlayerRepository players;
    private final AccessGuard access;

    public AuthService(UserDetailsService userDetailsService, PasswordEncoder passwordEncoder,
                       SecurityContextRepository securityContextRepository, PlayerRepository players,
                       AccessGuard access) {
        this.userDetailsService = userDetailsService;
        this.passwordEncoder = passwordEncoder;
        this.securityContextRepository = securityContextRepository;
        this.players = players;
        this.access = access;
    }

    /** Verifierar lösenordet och sparar inloggningen i HTTP-sessionen. */
    @Transactional(readOnly = true)
    public PlayerDto login(Long playerId, String password, HttpServletRequest request, HttpServletResponse response) {
        UserDetails user;
        try {
            user = userDetailsService.loadUserByUsername(String.valueOf(playerId));
        } catch (UsernameNotFoundException e) {
            log.warn("Misslyckad admininloggning: id={} är ingen administratör", playerId);
            throw new UnauthorizedException(WRONG_CREDENTIALS);
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            log.warn("Misslyckad admininloggning: fel lösenord för id={}", playerId);
            throw new UnauthorizedException(WRONG_CREDENTIALS);
        }
        // Nytt sessions-id vid inloggning (skydd mot session fixation).
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        Authentication auth = UsernamePasswordAuthenticationToken.authenticated(user.getUsername(), null, user.getAuthorities());
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
        PlayerDto admin = players.findById(playerId).map(PlayerDto::from).orElseThrow();
        log.info("Administratör inloggad: id={}, namn='{}'", admin.id(), admin.name());
        return admin;
    }

    @Transactional(readOnly = true)
    public Optional<PlayerDto> currentAdmin() {
        return access.currentAdminId().flatMap(id -> players.findByIdAndRole(id, Role.ADMIN)).map(PlayerDto::from);
    }

    @Transactional
    public void changePassword(String currentPassword, String newPassword) {
        Long id = access.currentAdminId().orElseThrow(() -> new UnauthorizedException("Inte inloggad"));
        Player admin = players.findByIdAndRole(id, Role.ADMIN).orElseThrow(() -> new UnauthorizedException("Inte inloggad"));
        if (!passwordEncoder.matches(currentPassword, admin.getPasswordHash())) {
            throw new UnauthorizedException(WRONG_CREDENTIALS);
        }
        admin.setPasswordHash(passwordEncoder.encode(newPassword));
    }
}
