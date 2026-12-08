package com.ment.abccard.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PhoneticMatcherTest {

    @ParameterizedTest(name = "sv: {0} ≈ {1} → {2}")
    @CsvSource({
            // rätt eller felstavat men låter likadant
            "MAMMA, MAMMA, true",
            "mamma, MAMMA, true",
            "MAMA, MAMMA, true",
            "MAMMAA, MAMMA, true",
            "KAT, KATT, true",
            "CATT, KATT, true",
            "ELIFANT, ELEFANT, true",
            "ELEFANNT, ELEFANT, true",
            "SJÖLDPADA, SKÖLDPADDA, true",
            "SKÖLPADA, SKÖLDPADDA, true",
            "JIRAF, GIRAFF, true",
            "HUNT, HUND, true",
            "SON, SOL, true",
            "SÅL, SOL, true",
            "FOGEL, FÅGEL, true",
            "JORDGUBE, JORDGUBBE, true",
            "HELICOPTER, HELIKOPTER, true",
            "HELIKOPER, HELIKOPTER, true",
            "PANKAKA, PANNKAKA, true",
            "ÄPLE, ÄPPLE, true",
            "EPLE, ÄPPLE, true",
            "TJYRKA, KYRKA, true",
            "en mama, MAMMA, true",
            // andra ord eller för långt ifrån
            "PAPPA, MAMMA, false",
            "PAPA, MAMMA, false",
            "FARMOR, MAMMA, false",
            "HUND, KATT, false",
            "HUS, SOL, false",
            "BANAN, ÄPPLE, false",
            "KO, KATT, false",
            "'', SOL, false"
    })
    void swedish(String answer, String expected, boolean match) {
        assertEquals(match, PhoneticMatcher.matches(answer, expected, "sv", 1));
    }

    @ParameterizedTest(name = "en: {0} ≈ {1} → {2}")
    @CsvSource({
            "MUM, MUM, true",
            "MOM, MUM, true",
            "KAT, CAT, true",
            "ELEFANT, ELEPHANT, true",
            "FONE, PHONE, true",
            "DADY, DADDY, true",
            "DAD, MUM, false",
            "DOG, CAT, false"
    })
    void english(String answer, String expected, boolean match) {
        assertEquals(match, PhoneticMatcher.matches(answer, expected, "en", 1));
    }

    @ParameterizedTest
    @CsvSource({"MAMMA, MAMA", "SKÖLDPADDA, ΣÖLDPADA", "GIRAFF, JIRAF", "KATT, KAT", "ÄPPLE, EPLE", "PIZZA, PISA"})
    void swedishKey(String word, String key) {
        assertEquals(key, PhoneticMatcher.key(word, "sv"));
    }
}
