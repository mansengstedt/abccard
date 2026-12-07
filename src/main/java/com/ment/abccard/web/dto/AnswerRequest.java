package com.ment.abccard.web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * Ett svar på ett kort. Antingen har barnet klickat på en bild (selectedCardId)
 * eller sagt ett ord (spokenText, från taligenkänning).
 */
public record AnswerRequest(
        Long playerId,
        @NotNull Long cardId,
        @NotNull @Pattern(regexp = "sv|en") String language,
        Long selectedCardId,
        String spokenText) {
}
