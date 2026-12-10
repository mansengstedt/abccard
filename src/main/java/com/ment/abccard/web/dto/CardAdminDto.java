package com.ment.abccard.web.dto;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardText;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * @param levels   nivåerna kortet ingår i, sorterade
 * @param image    bilden som visas (foto-URL om foto finns, annars emoji)
 * @param emoji    reservbild (emoji eller URL) när inget foto finns
 * @param hasPhoto om ett foto är uppladdat
 * @param playerId spelaren för ett spelarkort (ändras via spelaren), annars null
 */
public record CardAdminDto(Long id, List<Integer> levels, String category, String image, String emoji, boolean hasPhoto,
                           Map<String, String> words, Long playerId) {

    public static CardAdminDto from(Card c) {
        Map<String, String> words = new TreeMap<>();
        for (CardText t : c.getTexts()) {
            words.put(t.getLanguage(), t.getWord());
        }
        return new CardAdminDto(c.getId(), c.getLevels().stream().sorted().toList(), c.getCategory().getCode(),
                c.displayImage(), c.getImage(), c.hasPhoto(), words, c.getPlayerId());
    }
}
