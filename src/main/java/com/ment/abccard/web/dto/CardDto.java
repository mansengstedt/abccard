package com.ment.abccard.web.dto;

import com.ment.abccard.domain.CardText;

import java.util.List;

/** Ett kort så som det visas i spelet: ordet på framsidan, bilden (foto eller emoji) på baksidan. */
public record CardDto(Long id, List<Integer> levels, String language, String word, String image) {

    public static CardDto from(CardText t) {
        return new CardDto(t.getCard().getId(), List.copyOf(t.getCard().getLevels()), t.getLanguage(), t.getWord(),
                t.getCard().displayImage());
    }
}
