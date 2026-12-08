package com.ment.abccard.web.dto;

import com.ment.abccard.domain.CardText;

/** Ett kort så som det visas i spelet: ordet på framsidan, bilden (foto eller emoji) på baksidan. */
public record CardDto(Long id, int level, String language, String word, String image) {

    public static CardDto from(CardText t) {
        return new CardDto(t.getCard().getId(), t.getCard().getLevel(), t.getLanguage(), t.getWord(),
                t.getCard().displayImage());
    }
}
