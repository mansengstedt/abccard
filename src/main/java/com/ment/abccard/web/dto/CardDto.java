package com.ment.abccard.web.dto;

import com.ment.abccard.domain.CardText;

import java.util.List;

/**
 * Ett kort så som det visas i spelet: ordet på framsidan, bilden (foto eller emoji) på baksidan, och kategorikoden
 * (visas som symbol i kortets hörn).
 */
public record CardDto(Long id, List<Integer> levels, String language, String word, String image, String category) {

    public static CardDto from(CardText t) {
        var category = t.getCard().getCategory();
        return new CardDto(t.getCard().getId(), List.copyOf(t.getCard().getLevels()), t.getLanguage(), t.getWord(),
                t.getCard().displayImage(), category == null ? null : category.getCode());
    }
}
