package com.ment.abccard.web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * Ett svar på ett kort. Barnet har antingen klickat på en ledtråd (selectedCardId; en bild i TEXT-läge,
 * ett ord i SYMBOL-läge), skrivit ordet (typedText, SYMBOL-läge) eller sagt det (spokenText).
 * Inskrivna och talade svar jämförs fonetiskt, se PhoneticMatcher.
 */
public record AnswerRequest(
        Long playerId,
        @NotNull Long cardId,
        @NotNull @Pattern(regexp = "sv|en") String language,
        Long selectedCardId,
        String spokenText,
        String typedText,
        /** Kortet är redan besvarat rätt (man har gått tillbaka); rätt svar ger då varken stjärna eller present. */
        Boolean repeat) {
}
