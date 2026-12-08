package com.ment.abccard.web.dto;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardText;

import java.util.Map;
import java.util.TreeMap;

/**
 * @param image    bilden som visas (foto-URL om foto finns, annars emoji)
 * @param emoji    reservbild (emoji eller URL) när inget foto finns
 * @param hasPhoto om ett foto är uppladdat
 */
public record CardAdminDto(Long id, int level, String category, String image, String emoji, boolean hasPhoto,
                           Map<String, String> words) {

    public static CardAdminDto from(Card c) {
        Map<String, String> words = new TreeMap<>();
        for (CardText t : c.getTexts()) {
            words.put(t.getLanguage(), t.getWord());
        }
        return new CardAdminDto(c.getId(), c.getLevel(), c.getCategory().getCode(), c.displayImage(), c.getImage(),
                c.hasPhoto(), words);
    }
}
