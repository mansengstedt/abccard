package com.ment.abccard.web.controller;

import com.ment.abccard.security.AuthService;
import com.ment.abccard.web.config.OpenApiConfig;
import com.ment.abccard.web.dto.ChangePasswordRequest;
import com.ment.abccard.web.dto.LoginRequest;
import com.ment.abccard.web.dto.PlayerDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "Inloggning", description = """
        Administratörens inloggning, lösenordsbyte och CSRF-cookie. Utloggning sker med POST /api/auth/logout \
        (hanteras av Spring Security, svarar 204).""")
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
    @Operation(summary = "Inloggad administratör",
            description = "Returnerar administratören om en administratör är inloggad i sessionen. Sätter också "
                    + "CSRF-cookien XSRF-TOKEN; anropa den här först innan POST, PUT eller DELETE.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "En administratör är inloggad"),
            @ApiResponse(responseCode = "204", description = "Ingen administratör är inloggad")
    })
    @GetMapping("/me")
    public ResponseEntity<PlayerDto> me(@Parameter(hidden = true) CsrfToken csrfToken) {
        csrfToken.getToken();
        return service.currentAdmin().map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @Operation(summary = "Logga in som administratör",
            description = "Kontrollerar lösenordet för spelaren med angivet id (som måste vara administratör) och "
                    + "sparar inloggningen i sessionen (cookien JSESSIONID). Sessions-id byts vid inloggning.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Inloggad; administratören returneras"),
            @ApiResponse(responseCode = "400", description = "Id eller lösenord saknas"),
            @ApiResponse(responseCode = "401", description = "Fel lösenord, eller id:t är ingen administratör"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel")
    })
    @PostMapping("/login")
    public PlayerDto login(@Valid @RequestBody LoginRequest login,
                           @Parameter(hidden = true) HttpServletRequest request,
                           @Parameter(hidden = true) HttpServletResponse response) {
        return service.login(login.playerId(), login.password(), request, response);
    }

    @Operation(summary = "Byt administratörens lösenord",
            description = "Byter lösenord för den inloggade administratören. Nuvarande lösenord måste anges.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Lösenordet är bytt"),
            @ApiResponse(responseCode = "400", description = "Det nya lösenordet är inte 6–100 tecken"),
            @ApiResponse(responseCode = "401", description = "Inte inloggad, eller fel nuvarande lösenord"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel")
    })
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        service.changePassword(req.currentPassword(), req.newPassword());
    }
}
