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
 *   <li>Ett kort som är en enda bokstav (kategorin Bokstäver) godkänns också när barnet säger bokstavens namn,
 *       som taligenkänningen ofta skriver ut ("be", "ess", "bee").</li>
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

    /** Bokstävernas namn så som taligenkänningen kan skriva dem (versaler, utan skiljetecken). */
    private static final Map<String, Map<String, List<String>>> LETTER_NAMES = Map.of(
            "sv", Map.ofEntries(
                    Map.entry("A", List.of("A")), Map.entry("B", List.of("BE", "BÉ")), Map.entry("C", List.of("CE", "SE", "SÉ")),
                    Map.entry("D", List.of("DE", "DÉ")), Map.entry("E", List.of("E", "É")), Map.entry("F", List.of("EFF", "EF")),
                    Map.entry("G", List.of("GE", "GÉ", "JE")), Map.entry("H", List.of("HÅ", "HO")), Map.entry("I", List.of("I")),
                    Map.entry("J", List.of("JI", "JE", "JII")), Map.entry("K", List.of("KÅ", "KO")), Map.entry("L", List.of("ELL", "EL")),
                    Map.entry("M", List.of("EM", "EMM")), Map.entry("N", List.of("EN", "ENN")), Map.entry("O", List.of("O")),
                    Map.entry("P", List.of("PE", "PÉ")), Map.entry("Q", List.of("KU", "KÜ")), Map.entry("R", List.of("ÄR", "ERR", "ER")),
                    Map.entry("S", List.of("ESS", "ES")), Map.entry("T", List.of("TE", "TÉ")), Map.entry("U", List.of("U")),
                    Map.entry("V", List.of("VE", "VÉ")), Map.entry("W", List.of("DUBBELVE", "DUBBELVÉ")), Map.entry("X", List.of("EKS", "EXS", "EX")),
                    Map.entry("Y", List.of("Y")), Map.entry("Z", List.of("SÄTA", "SETA", "ZETA")), Map.entry("Å", List.of("Å")),
                    Map.entry("Ä", List.of("Ä")), Map.entry("Ö", List.of("Ö"))),
            "en", Map.ofEntries(
                    Map.entry("A", List.of("A", "AY", "EH")), Map.entry("B", List.of("BE", "BEE")), Map.entry("C", List.of("SEE", "SEA", "CEE")),
                    Map.entry("D", List.of("DEE")), Map.entry("E", List.of("E")), Map.entry("F", List.of("EF", "EFF")),
                    Map.entry("G", List.of("GEE", "JEE")), Map.entry("H", List.of("AITCH", "EITCH", "H")), Map.entry("I", List.of("I", "EYE", "AYE")),
                    Map.entry("J", List.of("JAY")), Map.entry("K", List.of("KAY", "OKAY")), Map.entry("L", List.of("EL", "ELL")),
                    Map.entry("M", List.of("EM")), Map.entry("N", List.of("EN")), Map.entry("O", List.of("O", "OH", "OWE")),
                    Map.entry("P", List.of("PEE", "PEA")), Map.entry("Q", List.of("QUEUE", "CUE", "Q")), Map.entry("R", List.of("ARE", "AR")),
                    Map.entry("S", List.of("ESS", "ES")), Map.entry("T", List.of("TEE", "TEA")), Map.entry("U", List.of("YOU", "U")),
                    Map.entry("V", List.of("VEE")), Map.entry("W", List.of("DOUBLEU", "DOUBLEYOU")), Map.entry("X", List.of("EX", "X")),
                    Map.entry("Y", List.of("WHY", "WYE")), Map.entry("Z", List.of("ZED", "ZEE"))));

    public static boolean matches(List<String> alternatives, String expected, String language, int baseTolerance) {
        if (alternatives == null || expected == null) {
            return false;
        }
        String letter = WordMatcher.normalize(expected);
        if (letter.length() == 1) {
            return matchesLetter(alternatives, letter, language);
        }
        int tolerance = WordMatcher.normalize(expected).length() <= 2 ? 0 : baseTolerance;
        return alternatives.stream()
                .filter(a -> a != null && !a.isBlank())
                .limit(MAX_ALTERNATIVES)
                .map(a -> numbersToWords(a, language))
                .anyMatch(a -> PhoneticMatcher.matches(a, expected, language, tolerance)
                        || WordMatcher.matches(a, expected, tolerance));
    }

    /** Ett enda talat ord som är bokstaven själv eller dess namn ("B", "be", "bee"). */
    static boolean matchesLetter(List<String> alternatives, String letter, String language) {
        List<String> names = LETTER_NAMES.getOrDefault(language, LETTER_NAMES.get("en")).getOrDefault(letter, List.of());
        return alternatives.stream()
                .filter(a -> a != null && !a.isBlank())
                .limit(MAX_ALTERNATIVES)
                .flatMap(a -> java.util.Arrays.stream(a.trim().split("[\\s,.!?]+")))
                .map(WordMatcher::normalize)
                .anyMatch(token -> token.equals(letter) || names.contains(token));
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
