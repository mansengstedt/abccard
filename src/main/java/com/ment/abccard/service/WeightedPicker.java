package com.ment.abccard.service;

import java.util.List;
import java.util.Map;
import java.util.random.RandomGenerator;
import java.util.function.Function;

/**
 * Viktad slumpning av kort: ju fler gånger ett kort redan visats under sessionen, desto mindre chans
 * att det väljs igen. Vikten är {@code 1 / (1 + n)²}, där n är antal visningar:
 * ett aldrig visat kort har vikt 1, ett visat en gång 1/4, två gånger 1/9 osv.
 * En extra faktor per kort kan ge vissa kort större chans, t.ex. spelarens eget namnkort (×2).
 */
public final class WeightedPicker {

    private WeightedPicker() {
    }

    public static double weight(int timesShown) {
        double d = 1.0 + Math.max(0, timesShown);
        return 1.0 / (d * d);
    }

    public static <T> T pick(List<T> items, Function<T, Long> id, Map<Long, Integer> shownCounts, RandomGenerator random) {
        return pick(items, id, shownCounts, random, item -> 1.0);
    }

    /** Som ovan, men varje korts vikt multipliceras med {@code factor} (1 = ingen skillnad). */
    public static <T> T pick(List<T> items, Function<T, Long> id, Map<Long, Integer> shownCounts, RandomGenerator random,
                             Function<T, Double> factor) {
        if (items.isEmpty()) {
            throw new IllegalArgumentException("Inga kort att välja bland");
        }
        Map<Long, Integer> shown = shownCounts == null ? Map.of() : shownCounts;
        double[] cumulative = new double[items.size()];
        double total = 0;
        for (int i = 0; i < items.size(); i++) {
            total += weight(shown.getOrDefault(id.apply(items.get(i)), 0)) * factor.apply(items.get(i));
            cumulative[i] = total;
        }
        double r = random.nextDouble() * total;
        for (int i = 0; i < cumulative.length; i++) {
            if (r < cumulative[i]) {
                return items.get(i);
            }
        }
        return items.getLast();
    }
}
