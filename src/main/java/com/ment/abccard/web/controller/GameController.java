package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardMode;
import com.ment.abccard.service.GameService;
import com.ment.abccard.web.config.OpenApiConfig;
import com.ment.abccard.web.dto.AnswerRequest;
import com.ment.abccard.web.dto.AnswerResult;
import com.ment.abccard.web.dto.CardDto;
import com.ment.abccard.web.dto.HintOptionDto;
import com.ment.abccard.web.dto.NextCardRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Spel", description = """
        Själva spelet: nästa kort, antal kort per kategori, ledtrådar och rättning av svar med stjärnor och \
        presenter. Kategorin Bokstäver ingår inte i "alla kategorier" utan måste väljas uttryckligen.""")
@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService service;

    public GameController(GameService service) {
        this.service = service;
    }

    @Operation(summary = "Nästa kort (enkel variant)",
            description = "Slumpar ett kort för språk och nivå, valfritt bland vissa kategorier. Kortet i "
                    + "excludeCardId visas inte två gånger i rad om det finns fler kort. Spelet använder "
                    + "POST-varianten, som även tar hänsyn till vilka kort som redan visats.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Nästa kort"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt språk eller nivå"),
            @ApiResponse(responseCode = "404", description = "Det finns inga kort för urvalet")
    })
    @GetMapping("/next")
    public CardDto next(@Parameter(description = "Språk", schema = @Schema(allowableValues = {"sv", "en"}))
                        @RequestParam @Pattern(regexp = "sv|en") String language,
                        @Parameter(description = "Nivå 1–5") @RequestParam @Min(1) @Max(5) int level,
                        @Parameter(description = "Kortet som visas nu") @RequestParam(required = false) Long excludeCardId,
                        @Parameter(description = "Kategorikoder, t.ex. ANIMALS; utan parameter = alla")
                        @RequestParam(required = false) List<String> categories) {
        return service.nextCard(language, level, excludeCardId, categories);
    }

    /** Nästa kort med viktad slumpning efter hur många gånger korten visats i sessionen. */
    @Operation(summary = "Nästa kort",
            description = """
                    Väljer nästa kort för språk, nivå och kategorier.
                    - **RANDOM** (standard): viktad slumpning. Kort som visats ofta i sessionen (shownCounts) får \
                    mindre chans, kort som spelaren ofta svarat fel på får större chans och kort spelaren kan får \
                    mindre chans. Spelarens eget namnkort får större chans.
                    - **SORTED**: kortet efter excludeCardId i bokstavsordning (språkets sorteringsregler); efter \
                    sista kortet börjar det om.""",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Nästa kort"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt språk, nivå eller okänd kategori"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Det finns inga kort för urvalet")
    })
    @PostMapping("/next")
    public CardDto next(@Valid @RequestBody NextCardRequest request) {
        return service.nextCard(request.language(), request.level(), request.excludeCardId(), request.categories(),
                request.shownCounts(), request.order(), request.playerId());
    }

    /** Antal kort per kategorikod för språk och nivå, t.ex. {"ANIMALS": 12, "PAW_PATROL": 7}. */
    @Operation(summary = "Antal kort per kategori",
            description = "Antal kort per kategorikod som finns för språket och nivån, t.ex. "
                    + "{\"ANIMALS\": 12, \"PAW_PATROL\": 7}. Samma urval som nästa kort väljs bland. Kategorier "
                    + "utan kort på nivån saknas i svaret.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Kategorikod → antal kort"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt språk eller nivå")
    })
    @GetMapping("/counts")
    public Map<String, Long> counts(@Parameter(description = "Språk", schema = @Schema(allowableValues = {"sv", "en"}))
                                    @RequestParam @Pattern(regexp = "sv|en") String language,
                                    @Parameter(description = "Nivå 1–5") @RequestParam @Min(1) @Max(5) int level) {
        return service.cardCounts(language, level);
    }

    @Operation(summary = "Ledtråd till ett kort",
            description = "Rätt alternativ plus andra alternativ i slumpad ordning (antal enligt inställningen "
                    + "hintImageCount). I läget TEXT är alternativen bilder, i läget SYMBOL ord. Alternativ från "
                    + "samma kategori och närliggande nivå föredras, och inga två alternativ är lika.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Alternativen"),
            @ApiResponse(responseCode = "400", description = "Ogiltigt språk eller läge"),
            @ApiResponse(responseCode = "404", description = "Kortet finns inte på språket")
    })
    @GetMapping("/cards/{cardId}/hint")
    public List<HintOptionDto> hint(@Parameter(description = "Kortets id") @PathVariable Long cardId,
                                    @Parameter(description = "Språk", schema = @Schema(allowableValues = {"sv", "en"}))
                                    @RequestParam @Pattern(regexp = "sv|en") String language,
                                    @Parameter(description = "TEXT: ordet visas, ledtråden är bilder. "
                                            + "SYMBOL: bilden visas, ledtråden är ord.")
                                    @RequestParam(defaultValue = "TEXT") CardMode mode) {
        return service.hint(cardId, language, mode);
    }

    @Operation(summary = "Rätta ett svar",
            description = """
                    Rättar ett svar på ett kort. Ange exakt ett av:
                    - **selectedCardId**: barnet valde ett alternativ i ledtråden (rätt om det är kortets id),
                    - **typedText**: barnet skrev ordet (jämförs fonetiskt med tillåten avvikelse; ord med högst \
                    två bokstäver kräver exakt svar),
                    - **spokenAlternatives**: taligenkänningens tolkningar, högst 10 (rätt om någon matchar).

                    Med playerId sparas framsteget på kortet, och rätt svar ger en stjärna; när spelarens antal \
                    rätt per present nås delas en slumpad present ut. repeat=true (kortet redan besvarat rätt) ger \
                    varken stjärna eller present.""",
            security = @SecurityRequirement(name = OpenApiConfig.CSRF))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Rätt eller fel, stjärnor mot nästa present och ev. present"),
            @ApiResponse(responseCode = "400", description = "Inget svar angivet, eller ogiltig indata"),
            @ApiResponse(responseCode = "401", description = "Spelaren är administratör och administratören är inte inloggad"),
            @ApiResponse(responseCode = "403", description = "CSRF-token saknas eller är fel"),
            @ApiResponse(responseCode = "404", description = "Kortet eller spelaren finns inte")
    })
    @PostMapping("/answer")
    public AnswerResult answer(@Valid @RequestBody AnswerRequest request) {
        return service.answer(request);
    }
}
