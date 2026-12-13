package com.ment.abccard.web.controller;

import com.ment.abccard.domain.Player;
import com.ment.abccard.service.NotFoundException;
import com.ment.abccard.service.PlayerService;
import com.ment.abccard.web.config.OpenApiConfig;
import com.ment.abccard.web.dto.PlayerDto;
import com.ment.abccard.web.dto.PlayerSettingsRequest;
import com.ment.abccard.web.dto.RewardDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Tag(name = "Spelare", description = """
        Spelarna (barnen) och administratörer: skapa, ändra inställningar, foto, presenter och ta bort. Barn behöver \
        ingen inloggning. För en administratör krävs att administratören är inloggad för att ändra dess \
        inställningar, foto och presenter. Att ta bort en spelare kräver alltid inloggad administratör.""")
@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService service;

    public PlayerController(PlayerService service) {
        this.service = service;
    }

    @Operation(summary = "Lista spelare",
            description = "Alla spelare och administratörer i den ordning de skapades, med inställningar.")
    @GetMapping
    public List<PlayerDto> list() {
        return service.list();
    }

    @Operation(summary = "Skapa en spelare",
            description = "Skapar en ny spelare (multipart). Ett spelarkort med spelarens namn skapas automatiskt i "
                    + "kategorin Speldeltagare. Profilbild anges antingen som figur (emoji i avatar) eller som foto.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Spelaren är skapad"),
            @ApiResponse(responseCode = "400", description = "Namn saknas eller är för långt, eller fotot är ingen bild"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "409", description = "Max antal spelare är redan skapade"),
            @ApiResponse(responseCode = "413", description = "Fotot är för stort")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PlayerDto create(@Parameter(description = "Spelarens namn (1–50 tecken)")
                            @RequestParam @NotBlank @Size(max = 50) String name,
                            @Parameter(description = "Figur som profilbild, t.ex. 🦊 (högst 32 tecken)")
                            @RequestParam(required = false) @Size(max = 32) String avatar,
                            @Parameter(description = "Foto som profilbild (bildfil)")
                            @RequestPart(required = false) MultipartFile photo) throws IOException {
        return service.create(name, avatar, bytes(photo), contentType(photo));
    }

    @Operation(summary = "Ändra spelarens inställningar",
            description = "Ändrar bara de fält som skickas, t.ex. namn, språk, nivå, ljud, svarssätt, kategorier, "
                    + "kortläge, kortordning, uppspelningstider, presentvärld och kategorisymbol på kortet. Ändras "
                    + "antal rätt per present nollställs räknaren mot nästa present. Namn och figur uppdaterar även "
                    + "spelarkortet.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spelaren efter ändringen"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt värde, t.ex. nivå utanför 1–5 eller okänd kategori"),
            @ApiResponse(responseCode = "401", description = "Spelaren är administratör och administratören är inte inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte")
    })
    @PutMapping("/{id}")
    public PlayerDto update(@Parameter(description = "Spelarens id") @PathVariable Long id,
                            @Valid @RequestBody PlayerSettingsRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Byt spelarens foto",
            description = "Laddar upp ett nytt foto (multipart, fältet photo) som profilbild. Fotot används även på "
                    + "spelarkortet.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spelaren med nytt foto"),
            @ApiResponse(responseCode = "400", description = "Filen är ingen bild"),
            @ApiResponse(responseCode = "401", description = "Spelaren är administratör och administratören är inte inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte"),
            @ApiResponse(responseCode = "413", description = "Fotot är för stort")
    })
    @PutMapping(path = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PlayerDto updatePhoto(@Parameter(description = "Spelarens id") @PathVariable Long id,
                                 @Parameter(description = "Bildfil (jpeg, png, …)") @RequestPart MultipartFile photo)
            throws IOException {
        return service.updatePhoto(id, bytes(photo), contentType(photo));
    }

    @Operation(summary = "Ta bort spelarens foto",
            description = "Tar bort fotot; spelaren visas med sin figur igen.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spelaren utan foto"),
            @ApiResponse(responseCode = "401", description = "Spelaren är administratör och administratören är inte inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte")
    })
    @DeleteMapping("/{id}/photo")
    public PlayerDto deletePhoto(@Parameter(description = "Spelarens id") @PathVariable Long id) {
        return service.deletePhoto(id);
    }

    @Operation(summary = "Hämta spelarens foto",
            description = "Profilbilden som bild. Svaret cachas inte (no-cache), så att ett nytt foto syns direkt.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Fotot",
                    content = @Content(mediaType = "image/*", schema = @Schema(type = "string", format = "binary"))),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte eller har inget foto")
    })
    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@Parameter(description = "Spelarens id") @PathVariable Long id) {
        Player p = service.getWithPhoto(id);
        if (!p.hasPhoto()) {
            throw new NotFoundException("Användare " + id + " har inget foto");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(p.getPhotoContentType()))
                .cacheControl(CacheControl.noCache())
                .body(p.getPhoto());
    }

    @Operation(summary = "Ta bort en spelare",
            description = "Tar bort spelaren med foto, presenter, framsteg och spelarkort. Kräver inloggad "
                    + "administratör. En administratör kan inte ta bort sig själv, och den sista administratören "
                    + "kan inte tas bort.",
            security = {@SecurityRequirement(name = OpenApiConfig.ADMIN_SESSION),
                    @SecurityRequirement(name = OpenApiConfig.CSRF)})
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Spelaren är borttagen"),
            @ApiResponse(responseCode = "401", description = "Ingen administratör är inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte"),
            @ApiResponse(responseCode = "409", description = "Administratören försöker ta bort sig själv eller den "
                    + "sista administratören")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "Spelarens id") @PathVariable Long id) {
        service.delete(id);
    }

    @Operation(summary = "Lista spelarens presenter",
            description = "Presenterna spelaren har fått, i den ordning de fåtts, med namn på valt språk.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Presenterna"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte")
    })
    @GetMapping("/{id}/rewards")
    public List<RewardDto> rewards(@Parameter(description = "Spelarens id") @PathVariable Long id,
                                   @Parameter(description = "Språk för presenternas namn",
                                           schema = @Schema(allowableValues = {"sv", "en"}))
                                   @RequestParam(defaultValue = "sv") String language) {
        return service.rewards(id, language);
    }

    /** Tar bort alla presenter och nollställer räknaren mot nästa present. */
    @Operation(summary = "Nollställ spelarens presenter",
            description = "Tar bort alla presenter (och därmed skattkistorna) och nollställer räknaren mot nästa present.",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Spelaren efter nollställningen"),
            @ApiResponse(responseCode = "401", description = "Spelaren är administratör och administratören är inte inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Spelaren finns inte")
    })
    @DeleteMapping("/{id}/rewards")
    public PlayerDto resetRewards(@Parameter(description = "Spelarens id") @PathVariable Long id) {
        return service.resetRewards(id);
    }

    private static byte[] bytes(MultipartFile f) throws IOException {
        return f == null || f.isEmpty() ? null : f.getBytes();
    }

    private static String contentType(MultipartFile f) {
        return f == null ? null : f.getContentType();
    }
}
