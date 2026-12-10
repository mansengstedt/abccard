package com.ment.abccard.service;

import com.ment.abccard.domain.CardProgress;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class ProgressFactorTest {

    @ParameterizedTest
    @CsvSource({
            "0, 0, 1.0",   // inga svar än
            "0, 2, 3.0",   // två missar: kommer tillbaka oftare (tak 3)
            "0, 5, 3.0",
            "2, 1, 1.0",   // lika bra som ett nytt kort
            "4, 0, 0.4",   // kan ordet: mer sällan (golv 0,4)
            "1, 0, 0.6667"})
    void factor(int correct, int wrong, double expected) {
        CardProgress p = new CardProgress(1L, 1L);
        p.setCorrect(correct);
        p.setWrong(wrong);
        assertThat(GameService.progressFactor(p)).isCloseTo(expected, within(1e-3));
    }

    @org.junit.jupiter.api.Test
    void noStatsGivesOne() {
        assertThat(GameService.progressFactor(null)).isEqualTo(1.0);
    }
}
