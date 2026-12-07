package com.ment.abccard.service;

import java.util.Arrays;
import java.util.Locale;

/**
 * Jämför ett talat (taligenkänt) svar med kortets ord och tillåter en konfigurerbar avvikelse
 * mätt som Levenshtein-avstånd. Exempel: "son" godkänns för SOL med maxDistance = 1.
 * <p>
 * Taligenkänning returnerar ofta flera ord ("en sol"), därför jämförs både hela frasen
 * och varje enskilt ord i frasen.
 */
public final class WordMatcher {

    private WordMatcher() {
    }

    public static boolean matches(String spoken, String expected, int maxDistance) {
        if (spoken == null || expected == null) {
            return false;
        }
        String target = normalize(expected);
        if (target.isEmpty()) {
            return false;
        }
        String whole = normalize(spoken);
        if (!whole.isEmpty() && levenshtein(whole, target) <= maxDistance) {
            return true;
        }
        return Arrays.stream(spoken.split("\\s+"))
                .map(WordMatcher::normalize)
                .filter(token -> !token.isEmpty())
                .anyMatch(token -> levenshtein(token, target) <= maxDistance);
    }

    /** Versaler och bara bokstäver kvar (ÅÄÖ behålls eftersom de är egna bokstäver på svenska). */
    static String normalize(String s) {
        return s.toUpperCase(Locale.ROOT).replaceAll("[^\\p{L}]", "");
    }

    static int levenshtein(String a, String b) {
        int[] prev = new int[b.length() + 1];
        int[] curr = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) {
            prev[j] = j;
        }
        for (int i = 1; i <= a.length(); i++) {
            curr[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                curr[j] = Math.min(Math.min(curr[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost);
            }
            int[] tmp = prev;
            prev = curr;
            curr = tmp;
        }
        return prev[b.length()];
    }
}
