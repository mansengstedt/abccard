package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardPhoto;
import com.ment.abccard.service.CardService;
import com.ment.abccard.web.config.OpenApiConfig;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.CardImportRequest;
import com.ment.abccard.web.dto.CardUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

/** Ladda in, ändra och lista kort. Ändringar kräver administratör (se SecurityConfig). */
@Tag(name = "Kort", description = """
        Kortadministration: lista, ladda in, ändra och ta bort kort och deras foton. Alla ändringar kräver \
        inloggad administratör. Spelarkort (kategorin PLAYERS) skapas och ändras via spelaren, inte här.""")
@RestController
@RequestMapping("/api/cards")
public class CardController {

    private final CardService service;

    public CardController(CardService service) {
        this.service = service;
    }

    @Operation(summary = "Lista alla kort",
            description = "Alla kort med ord per språk, symbol, kategori, nivåer och om kortet har foto.")
    @GetMapping
    public List<CardAdminDto> list() {
        return service.list();
    }

    @Operation(summary = "Ladda in kort",
            description = "Skapar ett eller flera kort, t.ex. "
                    + "[{\"levels\": [1, 2], \"category\": \"NATURE\", \"image\": \"☀️\", "
                    + "\"words\": {\"sv\": \"SOL\", \"en\": \"SUN\"}}]. "
                    + "Varje kort behöver en symbol och minst ett ord. Nivåer anges med levels (1–5; level finns "
                    + "kvar för en enda nivå). Utan kategori hamnar kortet i Övrigt (OTHER). Används även när ett "
                    + "kort skapas i appen (en lista med ett kort). Korten får nya id; foto laddas upp separat.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Korten är skapade och returneras med id"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt kort, t.ex. inget ord, okänd kategori eller "
                    + "kategorin PLAYERS"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<CardAdminDto> importCards(@RequestBody List<@Valid CardImportRequest> cards) {
        return service.importCards(cards);
    }

    @Operation(summary = "Ändra ett kort",
            description = "Ändrar bara de fält som skickas: nivåer, kategori, symbol och ord per språk. Ett tomt ord "
                    + "tar bort ordet för det språket.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Kortet efter ändringen"),
            @ApiResponse(responseCode = "400", description = "Ogiltig ändring"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Kortet finns inte"),
            @ApiResponse(responseCode = "409", description = "Kortet är ett spelarkort")
    })
    @PutMapping("/{id}")
    public CardAdminDto update(@Parameter(description = "Kortets id") @PathVariable Long id,
                               @Valid @RequestBody CardUpdateRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Ta bort ett kort",
            description = "Tar bort kortet med ord, nivåer, foto och barnens framsteg på kortet.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Kortet är borttaget"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Kortet finns inte"),
            @ApiResponse(responseCode = "409", description = "Kortet är ett spelarkort (tas bort med spelaren)")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "Kortets id") @PathVariable Long id) {
        service.delete(id);
    }

    /** Fotots URL innehåller ?v=<tidsstämpel>, så det kan cachas länge. */
    @Operation(summary = "Hämta kortets foto",
            description = "Fotot som visas i stället för symbolen. Svaret får cachas i 30 dagar; frontend lägger "
                    + "till ?v=<tidsstämpel> så att ett nytt foto får en ny adress.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Fotot",
                    content = @Content(mediaType = "image/*", schema = @Schema(type = "string", format = "binary"))),
            @ApiResponse(responseCode = "404", description = "Kortet har inget foto")
    })
    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@Parameter(description = "Kortets id") @PathVariable Long id) {
        CardPhoto photo = service.photo(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)))
                .body(photo.getPhoto());
    }

    @Operation(summary = "Koppla ett foto till kortet",
            description = "Laddar upp ett foto (multipart, fältet photo) som visas i stället för symbolen, både på "
                    + "kortets baksida och som ledtråd. Ersätter ett tidigare foto.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Kortet med foto"),
            @ApiResponse(responseCode = "400", description = "Filen är ingen bild"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Kortet finns inte"),
            @ApiResponse(responseCode = "409", description = "Kortet är ett spelarkort"),
            @ApiResponse(responseCode = "413", description = "Filen är för stor")
    })
    @PutMapping(path = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CardAdminDto setPhoto(@Parameter(description = "Kortets id") @PathVariable Long id,
                                 @Parameter(description = "Bildfil (jpeg, png, …)") @RequestPart MultipartFile photo)
            throws IOException {
        return service.setPhoto(id, photo.getBytes(), photo.getContentType());
    }

    @Operation(summary = "Ta bort kortets foto",
            description = "Tar bort fotot; kortet visar sin symbol igen.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Kortet utan foto"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Kortet finns inte"),
            @ApiResponse(responseCode = "409", description = "Kortet är ett spelarkort")
    })
    @DeleteMapping("/{id}/photo")
    public CardAdminDto deletePhoto(@Parameter(description = "Kortets id") @PathVariable Long id) {
        return service.deletePhoto(id);
    }
}
