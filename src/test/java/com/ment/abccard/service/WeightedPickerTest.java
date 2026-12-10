package com.ment.abccard.service;

import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.SplittableRandom;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WeightedPickerTest {

    @Test
    void weightDecreasesWithTimesShown() {
        assertEquals(1.0, WeightedPicker.weight(0));
        assertEquals(0.25, WeightedPicker.weight(1));
        assertEquals(1.0 / 9, WeightedPicker.weight(2), 1e-12);
    }

    @Test
    void unseenCardsArePickedMoreOften() {
        List<Long> ids = List.of(1L, 2L);
        Map<Long, Integer> shown = Map.of(1L, 3); // kort 1 visat 3 gånger: vikt 1/16 mot 1
        Map<Long, Integer> picks = new HashMap<>();
        SplittableRandom random = new SplittableRandom(42);
        for (int i = 0; i < 17_000; i++) {
            picks.merge(WeightedPicker.pick(ids, Function.identity(), shown, random), 1, Integer::sum);
        }
        // Förväntat ca 1000 mot 16000
        assertTrue(picks.get(1L) > 700 && picks.get(1L) < 1300, "kort 1 valdes " + picks.get(1L) + " gånger");
    }

    @Test
    void factorGivesACardMoreChance() {
        List<Long> ids = List.of(1L, 2L);
        Map<Long, Integer> picks = new HashMap<>();
        SplittableRandom random = new SplittableRandom(3);
        for (int i = 0; i < 9_000; i++) {
            picks.merge(WeightedPicker.pick(ids, Function.identity(), Map.of(), random, id -> id == 1L ? 2.0 : 1.0),
                    1, Integer::sum);
        }
        // Förväntat ca 6000 mot 3000 (kort 1 har dubbel vikt)
        assertTrue(picks.get(1L) > 5600 && picks.get(1L) < 6400, "kort 1 valdes " + picks.get(1L) + " gånger");
    }

    @Test
    void withoutCountsAllCardsAreEquallyLikely() {
        List<Long> ids = List.of(1L, 2L, 3L);
        Map<Long, Integer> picks = new HashMap<>();
        SplittableRandom random = new SplittableRandom(7);
        for (int i = 0; i < 30_000; i++) {
            picks.merge(WeightedPicker.pick(ids, Function.identity(), null, random), 1, Integer::sum);
        }
        picks.values().forEach(n -> assertTrue(n > 9_000 && n < 11_000, "ojämn fördelning: " + picks));
    }
}
