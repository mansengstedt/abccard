package com.ment.abccard.service;

import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rättar ett talat svar. Taligenkänningen ger flera alternativa tolkningar av samma yttrande
 * (t.ex. "sol", "sål", "soul"); svaret är rätt om <em>något</em> alternativ matchar kortets ord.
 * <p>
 * Varje alternativ förbereds innan det jämförs:
 * <ul>
 *   <li>Siffror 0–10 skrivs som ord ("1" → ETT / ONE), eftersom taligenkänningen ofta skriver siffror.</li>
 *   <li>Hela frasen jämförs (utan mellanrum, så "pann kaka" ≈ PANNKAKA) och varje enskilt ord
 *       ("det är en sol" ≈ SOL); det sköter {@link PhoneticMatcher} och {@link WordMatcher}.</li>
 *   <li>Ord med högst två bokstäver (IS, KO, EN …) kräver exakt ljudlikhet: en avvikelse på en bokstav
 *       skulle annars godkänna nästan vad som helst.</li>
 * </ul>
 */
public final class SpokenAnswerMatcher {

    /** Taligenkänningen skickar högst så många alternativ, och vart och ett är högst så långt. */
    public static final int MAX_ALTERNATIVES = 10;
    public static final int MAX_LENGTH = 200;

    private static final Pattern NUMBER = Pattern.compile("(?<![\\p{L}\\d])(10|\\d)(?![\\p{L}\\d])");

    private static final Map<String, List<String>> NUMBER_WORDS = Map.of(
            "sv", List.of("NOLL", "ETT", "TVÅ", "TRE", "FYRA", "FEM", "SEX", "SJU", "ÅTTA", "NIO", "TIO"),
            "en", List.of("ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN"));

    private SpokenAnswerMatcher() {
    }

    public static boolean matches(List<String> alternatives, String expected, String language, int baseTolerance) {
        if (alternatives == null || expected == null) {
            return false;
        }
        int tolerance = WordMatcher.normalize(expected).length() <= 2 ? 0 : baseTolerance;
        return alternatives.stream()
                .filter(a -> a != null && !a.isBlank())
                .limit(MAX_ALTERNATIVES)
                .map(a -> numbersToWords(a, language))
                .anyMatch(a -> PhoneticMatcher.matches(a, expected, language, tolerance)
                        || WordMatcher.matches(a, expected, tolerance));
    }

    /** "1" → "ETT" (sv) / "ONE" (en) för 0–10; andra tal lämnas orörda. */
    static String numbersToWords(String text, String language) {
        List<String> words = NUMBER_WORDS.getOrDefault(language, NUMBER_WORDS.get("en"));
        Matcher m = NUMBER.matcher(text);
        StringBuilder out = new StringBuilder();
        while (m.find()) {
            m.appendReplacement(out, words.get(Integer.parseInt(m.group(1))));
        }
        m.appendTail(out);
        return out.toString();
    }
}
