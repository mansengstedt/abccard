package com.ment.abccard.domain;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CardTest {

    @Test
    void displayImageIsEmojiWithoutPhoto() {
        Card card = new Card();
        card.setId(5L);
        card.setImage("☀️");
        assertFalse(card.hasPhoto());
        assertEquals("☀️", card.displayImage());
    }

    @Test
    void displayImageIsPhotoUrlWithVersion() {
        Card card = new Card();
        card.setId(5L);
        card.setImage("☀️");
        card.setPhotoUpdatedAt(Instant.ofEpochMilli(1234));
        assertTrue(card.hasPhoto());
        assertEquals("/api/cards/5/photo?v=1234", card.displayImage());
    }

    @Test
    void putTextReplacesExistingLanguage() {
        Card card = new Card();
        card.putText("sv", "SOL");
        card.putText("sv", "SOLEN");
        card.putText("en", "SUN");
        assertEquals(2, card.getTexts().size());
        assertEquals("SOLEN", card.getTexts().getFirst().getWord());
    }
}
