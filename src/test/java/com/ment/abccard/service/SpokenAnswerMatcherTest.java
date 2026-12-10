package com.ment.abccard.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class SpokenAnswerMatcherTest {

    @Test
    void anyAlternativeMayMatch() {
        assertThat(SpokenAnswerMatcher.matches(List.of("soul", "sål", "sol"), "SOL", "sv", 1)).isTrue();
    }

    @Test
    void noAlternativeMatches() {
        assertThat(SpokenAnswerMatcher.matches(List.of("katt", "kant"), "SOL", "sv", 1)).isFalse();
    }

    @Test
    void wordInsideSentence() {
        assertThat(SpokenAnswerMatcher.matches(List.of("det är en sol"), "SOL", "sv", 1)).isTrue();
    }

    @Test
    void wordSplitInTwo() {
        assertThat(SpokenAnswerMatcher.matches(List.of("pann kaka"), "PANNKAKA", "sv", 1)).isTrue();
    }

    @Test
    void closeSoundIsAccepted() {
        assertThat(SpokenAnswerMatcher.matches(List.of("son"), "SOL", "sv", 1)).isTrue();
    }

    @ParameterizedTest
    @CsvSource({
            "1, sv, ETT",
            "3, sv, TRE",
            "10, sv, TIO",
            "1, en, ONE",
            "7, en, SEVEN"})
    void digitsAreReadAsNumberWords(String spoken, String language, String word) {
        assertThat(SpokenAnswerMatcher.matches(List.of(spoken), word, language, 1)).isTrue();
    }

    @Test
    void numbersToWordsLeavesOtherNumbers() {
        assertThat(SpokenAnswerMatcher.numbersToWords("1 och 12", "sv")).isEqualTo("ETT och 12");
    }

    @Test
    void shortWordsRequireExactSound() {
        assertThat(SpokenAnswerMatcher.matches(List.of("is"), "IS", "sv", 1)).isTrue();
        assertThat(SpokenAnswerMatcher.matches(List.of("os"), "IS", "sv", 1)).isFalse();
    }

    @Test
    void blankAndMissingAlternatives() {
        assertThat(SpokenAnswerMatcher.matches(List.of(" ", ""), "SOL", "sv", 1)).isFalse();
        assertThat(SpokenAnswerMatcher.matches(null, "SOL", "sv", 1)).isFalse();
    }
}
