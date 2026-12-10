package com.ment.abccard.web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Ett svar på ett kort. Barnet har antingen klickat på en ledtråd (selectedCardId; en bild i TEXT-läge,
 * ett ord i SYMBOL-läge), skrivit ordet (typedText, SYMBOL-läge) eller sagt det (spokenAlternatives:
 * taligenkänningens alternativa tolkningar; spokenText = ett enda alternativ, finns kvar för äldre klienter).
 * Inskrivna och talade svar jämförs fonetiskt, se PhoneticMatcher och SpokenAnswerMatcher.
 */
public record AnswerRequest(
        Long playerId,
        @NotNull Long cardId,
        @NotNull @Pattern(regexp = "sv|en") String language,
        Long selectedCardId,
        String spokenText,
        String typedText,
        @Size(max = 10) List<@Size(max = 200) String> spokenAlternatives,
        //Kortet är redan besvarat rätt (man har gått tillbaka); rätt svar ger då varken stjärna eller present.
        Boolean repeat) {
}
