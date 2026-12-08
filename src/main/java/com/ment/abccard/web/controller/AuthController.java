package com.ment.abccard.web.controller;

import com.ment.abccard.security.AuthService;
import com.ment.abccard.web.dto.ChangePasswordRequest;
import com.ment.abccard.web.dto.LoginRequest;
import com.ment.abccard.web.dto.PlayerDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

/**
 * Inloggning för administratören. Utloggning hanteras av Spring Security: POST /api/auth/logout.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    /**
     * Inloggad administratör (200) eller ingen (204). Anropas vid start och sätter även
     * CSRF-cookien XSRF-TOKEN som frontend skickar med i headern X-XSRF-TOKEN.
     */
    @GetMapping("/me")
    public ResponseEntity<PlayerDto> me(CsrfToken csrfToken) {
        csrfToken.getToken();
        return service.currentAdmin().map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/login")
    public PlayerDto login(@Valid @RequestBody LoginRequest login, HttpServletRequest request, HttpServletResponse response) {
        return service.login(login.playerId(), login.password(), request, response);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        service.changePassword(req.currentPassword(), req.newPassword());
    }
}
