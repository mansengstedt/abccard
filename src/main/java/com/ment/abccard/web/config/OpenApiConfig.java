package com.ment.abccard.web.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.security.SecuritySchemes;
import org.springframework.context.annotation.Configuration;

/**
 * Övergripande OpenAPI-beskrivning (Swagger UI: /swagger-ui.html, JSON: /v3/api-docs).
 * Säkerhetsschemana beskriver hur administratörens session och CSRF-skyddet fungerar; Swagger UI skickar
 * CSRF-headern automatiskt (springdoc.swagger-ui.csrf.enabled i application.yaml).
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "ABC-kort API",
                version = "1.0",
                description = """
                        REST-API för ABC-kort, ett läsinlärningsspel för barn 3–6 år. Ett kort visar ett ord (eller en \
                        bild) och barnet svarar genom att välja rätt bild/ord bland ledtrådar, skriva ordet eller säga \
                        det. Rätt svar ger stjärnor och efter ett antal stjärnor en present.

                        **Spelare och administratör.** Barn väljer sin spelare utan inloggning. En administratör loggar \
                        in med lösenord (`POST /api/auth/login`) och får en sessionscookie (`JSESSIONID`). Följande \
                        kräver inloggad administratör: att ta bort spelare (`DELETE /api/players/{id}`) och alla \
                        ändringar av kort (`POST`, `PUT` och `DELETE` under `/api/cards`). Administratörens egna \
                        inställningar och svar kräver också att administratören är inloggad.

                        **CSRF.** Alla anrop som ändrar något (`POST`, `PUT`, `DELETE`) kräver headern `X-XSRF-TOKEN` \
                        med värdet från cookien `XSRF-TOKEN`. Cookien sätts av `GET /api/auth/me`. I Swagger UI: kör \
                        `GET /api/auth/me` först; därefter skickar Swagger UI headern automatiskt.

                        **Språk.** Parametern `language` är `sv` eller `en`. **Nivå** är 1–5.

                        **Fel** returneras som `application/problem+json` (RFC 9457) med `title`, `status` och \
                        `detail`: 400 ogiltig indata, 401 inte inloggad/fel lösenord, 403 saknar behörighet eller \
                        CSRF-token, 404 finns inte, 409 konflikt (t.ex. max antal spelare), 413 för stor fil."""))
@SecuritySchemes({
        @SecurityScheme(
                name = OpenApiConfig.ADMIN_SESSION,
                type = SecuritySchemeType.APIKEY,
                in = SecuritySchemeIn.COOKIE,
                paramName = "JSESSIONID",
                description = "Administratörens session. Sätts av POST /api/auth/login och tas bort av "
                        + "POST /api/auth/logout. Sessionen ligger i serverns minne och försvinner vid omstart."),
        @SecurityScheme(
                name = OpenApiConfig.CSRF,
                type = SecuritySchemeType.APIKEY,
                in = SecuritySchemeIn.HEADER,
                paramName = "X-XSRF-TOKEN",
                description = "CSRF-token: värdet i cookien XSRF-TOKEN (sätts av GET /api/auth/me). "
                        + "Krävs för alla POST, PUT och DELETE.")
})
public class OpenApiConfig {

    /** Säkerhetsschema för endpoints som kräver inloggad administratör. */
    public static final String ADMIN_SESSION = "adminSession";
    /** Säkerhetsschema för CSRF-headern som krävs vid POST, PUT och DELETE. */
    public static final String CSRF = "csrf";
}
