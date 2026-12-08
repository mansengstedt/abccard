package com.ment.abccard.service;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;

/**
 * Generös jämförelse av ett inskrivet eller talat ord mot kortets ord, baserad på hur orden <em>låter</em>.
 * <p>
 * Steg 1: båda orden översätts till en fonetisk nyckel. Stavningar som låter likadant blir samma tecken,
 * t.ex. CK→K, C→K/S, Z→S, W→V, X→KS, mjukt G→J (GIRAFF ≈ JIRAFF), SJ/SCH/SK+mjuk vokal→ett sje-ljud,
 * TJ/KJ/K+mjuk vokal→ett tje-ljud, Ä→E, Å→O, och dubbelteckning tas bort (MAMMA → MAMA).
 * <p>
 * Steg 2: nycklarna jämförs med ett viktat Levenshtein-avstånd där närliggande ljud (B/P, D/T, G/K,
 * F/V, M/N, I/Y, I/E, O/U …) bara kostar 0,5. Tillåtet avstånd är {@code baseTolerance} (inställningen
 * {@code speech.max.distance}) plus 1 för ord med minst 6 ljud och ytterligare 1 från 9 ljud.
 * <p>
 * Exempel med baseTolerance = 1: MAMA ≈ MAMMA, ELIFANT ≈ ELEFANT, SJÖLDPADA ≈ SKÖLDPADDA, KAT ≈ KATT,
 * men PAPPA ≠ MAMMA (två olika konsonanter som inte låter lika).
 */
public final class PhoneticMatcher {

    /** Ljudpar som ligger nära varandra och därför bara kostar 0,5 att byta. */
    private static final Set<String> SIMILAR = Set.of(
            "BP", "DT", "GK", "FV", "MN", "SΣ", "ΣΘ", "JΘ", "KΘ",
            "IY", "EI", "OU", "UY", "EÖ", "AO", "ÖY");

    /** Sje-ljud (SJ, SCH, SK före mjuk vokal …). */
    private static final char SJ = 'Σ';
    /** Tje-ljud (TJ, KJ, K före mjuk vokal, engelska CH). */
    private static final char TJ = 'Θ';

    private static final String SOFT_VOWELS = "EIYÄÖ";

    private PhoneticMatcher() {
    }

    /**
     * @param answer        det barnet skrev eller sa (kan vara flera ord, t.ex. "en sol")
     * @param expected      kortets ord
     * @param language      "sv" eller "en"
     * @param baseTolerance grundtolerans, se klassbeskrivningen
     */
    public static boolean matches(String answer, String expected, String language, int baseTolerance) {
        if (answer == null || expected == null) {
            return false;
        }
        String target = key(expected, language);
        if (target.isEmpty()) {
            return false;
        }
        double allowed = allowedDistance(target, baseTolerance);
        if (closeEnough(key(answer, language), target, allowed)) {
            return true;
        }
        return Arrays.stream(answer.trim().split("\\s+"))
                .map(token -> key(token, language))
                .anyMatch(token -> closeEnough(token, target, allowed));
    }

    static double allowedDistance(String targetKey, int baseTolerance) {
        int len = targetKey.length();
        return baseTolerance + (len >= 6 ? 1 : 0) + (len >= 9 ? 1 : 0);
    }

    private static boolean closeEnough(String key, String target, double allowed) {
        return !key.isEmpty() && distance(key, target) <= allowed + 1e-9;
    }

    /** Fonetisk nyckel: versaler, bara bokstäver, ljudlika stavningar sammanslagna, ingen dubbelteckning. */
    public static String key(String word, String language) {
        String s = word.toUpperCase(Locale.ROOT).replaceAll("[^\\p{L}]", "");
        s = s.replace('É', 'E').replace('È', 'E').replace('Ê', 'E').replace('Æ', 'Ä')
                .replace('À', 'A').replace('Á', 'A').replace('Ü', 'Y').replace('Ø', 'Ö');
        s = "en".equals(language) ? english(s) : swedish(s);
        s = s.replace('Ä', 'E').replace('Å', 'O');
        return collapseDoubles(s);
    }

    private static String swedish(String s) {
        s = s.replace("SKJ", "" + SJ).replace("STJ", "" + SJ).replace("SCH", "" + SJ)
                .replace("SJ", "" + SJ).replace("SH", "" + SJ).replace("CH", "" + SJ);
        s = softBefore(s, "SK", SJ);
        s = s.replace("TJ", "" + TJ).replace("KJ", "" + TJ);
        s = softBefore(s, "K", TJ);
        s = s.replace("GJ", "J").replace("DJ", "J").replace("HJ", "J").replace("LJ", "J");
        s = softBefore(s, "G", 'J');
        return common(s);
    }

    private static String english(String s) {
        if (s.startsWith("KN")) s = s.substring(1);
        if (s.startsWith("WR")) s = s.substring(1);
        s = s.replace("SH", "" + SJ).replace("CH", "" + TJ).replace("TH", "T").replace("GH", "");
        if (s.endsWith("Y") && s.length() > 1) s = s.substring(0, s.length() - 1) + "I";
        return common(s);
    }

    private static String common(String s) {
        s = s.replace("CK", "K").replace("PH", "F").replace("QU", "KV").replace('Q', 'K')
                .replace("X", "KS").replace('Z', 'S').replace('W', 'V');
        s = softBefore(s, "C", 'S');
        return s.replace('C', 'K');
    }

    /** Ersätt {@code from} med {@code to} när det står före en mjuk vokal (E, I, Y, Ä, Ö). */
    private static String softBefore(String s, String from, char to) {
        StringBuilder out = new StringBuilder(s.length());
        int i = 0;
        while (i < s.length()) {
            if (s.startsWith(from, i) && i + from.length() < s.length()
                    && SOFT_VOWELS.indexOf(s.charAt(i + from.length())) >= 0) {
                out.append(to);
                i += from.length();
            } else {
                out.append(s.charAt(i++));
            }
        }
        return out.toString();
    }

    private static String collapseDoubles(String s) {
        StringBuilder out = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            if (i == 0 || s.charAt(i) != s.charAt(i - 1)) {
                out.append(s.charAt(i));
            }
        }
        return out.toString();
    }

    /** Viktat Levenshtein-avstånd: närliggande ljud och ett stumt H kostar 0,5, övrigt 1. */
    static double distance(String a, String b) {
        double[] prev = new double[b.length() + 1];
        double[] curr = new double[b.length() + 1];
        for (int j = 1; j <= b.length(); j++) {
            prev[j] = prev[j - 1] + indelCost(b.charAt(j - 1));
        }
        for (int i = 1; i <= a.length(); i++) {
            curr[0] = prev[0] + indelCost(a.charAt(i - 1));
            for (int j = 1; j <= b.length(); j++) {
                double sub = prev[j - 1] + substitutionCost(a.charAt(i - 1), b.charAt(j - 1));
                double del = prev[j] + indelCost(a.charAt(i - 1));
                double ins = curr[j - 1] + indelCost(b.charAt(j - 1));
                curr[j] = Math.min(sub, Math.min(del, ins));
            }
            double[] tmp = prev;
            prev = curr;
            curr = tmp;
        }
        return prev[b.length()];
    }

    private static double indelCost(char c) {
        return c == 'H' ? 0.5 : 1.0;
    }

    private static double substitutionCost(char a, char b) {
        if (a == b) return 0;
        return SIMILAR.contains("" + a + b) || SIMILAR.contains("" + b + a) ? 0.5 : 1.0;
    }
}
