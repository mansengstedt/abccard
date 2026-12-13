package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardMode;
import com.ment.abccard.service.GameService;
import com.ment.abccard.web.dto.AnswerRequest;
import com.ment.abccard.web.dto.AnswerResult;
import com.ment.abccard.web.dto.CardDto;
import com.ment.abccard.web.dto.HintOptionDto;
import com.ment.abccard.web.dto.NextCardRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService service;

    public GameController(GameService service) {
        this.service = service;
    }

    @GetMapping("/next")
    public CardDto next(@RequestParam @Pattern(regexp = "sv|en") String language,
                        @RequestParam @Min(1) @Max(5) int level,
                        @RequestParam(required = false) Long excludeCardId,
                        @RequestParam(required = false) List<String> categories) {
        return service.nextCard(language, level, excludeCardId, categories);
    }

    /** Nästa kort med viktad slumpning efter hur många gånger korten visats i sessionen. */
    @PostMapping("/next")
    public CardDto next(@Valid @RequestBody NextCardRequest request) {
        return service.nextCard(request.language(), request.level(), request.excludeCardId(), request.categories(),
                request.shownCounts(), request.order(), request.playerId());
    }

    /** Antal kort per kategorikod för språk och nivå, t.ex. {"ANIMALS": 12, "PAW_PATROL": 7}. */
    @GetMapping("/counts")
    public Map<String, Long> counts(@RequestParam @Pattern(regexp = "sv|en") String language,
                                    @RequestParam @Min(1) @Max(5) int level) {
        return service.cardCounts(language, level);
    }

    @GetMapping("/cards/{cardId}/hint")
    public List<HintOptionDto> hint(@PathVariable Long cardId,
                                    @RequestParam @Pattern(regexp = "sv|en") String language,
                                    @RequestParam(defaultValue = "TEXT") CardMode mode) {
        return service.hint(cardId, language, mode);
    }

    @PostMapping("/answer")
    public AnswerResult answer(@Valid @RequestBody AnswerRequest request) {
        return service.answer(request);
    }
}
