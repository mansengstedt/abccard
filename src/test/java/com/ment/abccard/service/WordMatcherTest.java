package com.ment.abccard.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WordMatcherTest {

    @Test
    void exactMatchIgnoresCaseAndPunctuation() {
        assertTrue(WordMatcher.matches("sol!", "SOL", 0));
    }

    @Test
    void sonAcceptedForSolWithToleranceOne() {
        assertTrue(WordMatcher.matches("son", "SOL", 1));
        assertFalse(WordMatcher.matches("son", "SOL", 0));
    }

    @Test
    void matchesSingleWordInsidePhrase() {
        assertTrue(WordMatcher.matches("en sol", "SOL", 0));
        assertTrue(WordMatcher.matches("det är en katt", "KATT", 1));
    }

    @Test
    void swedishLettersAreKept() {
        assertEquals("ÄPPLE", WordMatcher.normalize("äpple"));
        assertTrue(WordMatcher.matches("äpple", "ÄPPLE", 0));
    }

    @Test
    void differentWordRejected() {
        assertFalse(WordMatcher.matches("hus", "SOL", 1));
        assertFalse(WordMatcher.matches("", "SOL", 1));
        assertFalse(WordMatcher.matches(null, "SOL", 1));
    }

    @Test
    void levenshteinDistance() {
        assertEquals(0, WordMatcher.levenshtein("SOL", "SOL"));
        assertEquals(1, WordMatcher.levenshtein("SON", "SOL"));
        assertEquals(3, WordMatcher.levenshtein("KITTEN", "SITTING"));
    }
}
