package com.ment.abccard.web.dto;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardText;

import java.util.Map;
import java.util.TreeMap;

public record CardAdminDto(Long id, int level, String image, Map<String, String> words) {

    public static CardAdminDto from(Card c) {
        Map<String, String> words = new TreeMap<>();
        for (CardText t : c.getTexts()) {
            words.put(t.getLanguage(), t.getWord());
        }
        return new CardAdminDto(c.getId(), c.getLevel(), c.getImage(), words);
    }
}
