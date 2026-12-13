package com.ment.abccard.service;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardMode;
import com.ment.abccard.domain.CardOrder;
import com.ment.abccard.domain.CardProgress;
import com.ment.abccard.domain.CardText;
import com.ment.abccard.domain.Category;
import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.PlayerReward;
import com.ment.abccard.domain.Reward;
import com.ment.abccard.repository.CardProgressRepository;
import com.ment.abccard.repository.CardTextRepository;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.repository.PlayerRewardRepository;
import com.ment.abccard.repository.RewardRepository;
import com.ment.abccard.security.AccessGuard;
import com.ment.abccard.web.dto.AnswerRequest;
import com.ment.abccard.web.dto.AnswerResult;
import com.ment.abccard.web.dto.CardDto;
import com.ment.abccard.web.dto.HintOptionDto;
import com.ment.abccard.web.dto.RewardDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Function;

@Slf4j
@Service
@Transactional
public class GameService {

    private final CardTextRepository cardTexts;
    private final PlayerRepository players;
    private final RewardRepository rewards;
    private final PlayerRewardRepository playerRewards;
    private final SettingsService settings;
    private final AccessGuard access;
    private final CardProgressRepository progress;

    public GameService(CardTextRepository cardTexts, PlayerRepository players, RewardRepository rewards,
                       PlayerRewardRepository playerRewards, SettingsService settings, AccessGuard access,
                       CardProgressRepository progress) {
        this.progress = progress;
        this.access = access;
        this.cardTexts = cardTexts;
        this.players = players;
        this.rewards = rewards;
        this.playerRewards = playerRewards;
        this.settings = settings;
    }

    /**
     * Slumpar fram nästa kort för språk, nivå och (valfritt) kategorier. Det föregående kortet
     * (excludeCardId) undviks om det finns fler kort att välja på.
     */
    @Transactional(readOnly = true)
    public CardDto nextCard(String language, int level, Long excludeCardId, Collection<String> categories) {
        return nextCard(language, level, excludeCardId, categories, Map.of());
    }

    /**
     * Som ovan, men kort som visats många gånger under sessionen ({@code shownCounts}) får mindre chans,
     * se {@link WeightedPicker}.
     */
    @Transactional(readOnly = true)
    public CardDto nextCard(String language, int level, Long excludeCardId, Collection<String> categories,
                            Map<Long, Integer> shownCounts) {
        return nextCard(language, level, excludeCardId, categories, shownCounts, CardOrder.RANDOM);
    }

    /**
     * Som ovan med valbar ordning. SORTED ger kortet som kommer efter {@code excludeCardId} i bokstavsordning
     * (språkets sorteringsregler, t.ex. Å, Ä, Ö sist på svenska); efter sista kortet börjar det om från början.
     * Utan {@code excludeCardId}, eller om det kortet inte finns bland kandidaterna, blir det första kortet.
     */
    @Transactional(readOnly = true)
    public CardDto nextCard(String language, int level, Long excludeCardId, Collection<String> categories,
                            Map<Long, Integer> shownCounts, CardOrder order) {
        return nextCard(language, level, excludeCardId, categories, shownCounts, order, null);
    }

    /** Spelarens eget namnkort (kategorin Speldeltagare) får så mycket större chans vid slumpning. */
    static final double OWN_CARD_FACTOR = 2.0;

    /**
     * Hur mycket oftare (eller mer sällan) ett kort ska komma, utifrån barnets svar: {@code (1 + fel) / (1 + rätt/2)},
     * begränsat till 0,4–3. Nytt kort: 1. Två missar: 3 (kommer tillbaka oftare). Fyra rätt utan fel: 0,4 (kan ordet).
     */
    static double progressFactor(CardProgress p) {
        if (p == null) {
            return 1.0;
        }
        double factor = (1.0 + p.getWrong()) / (1.0 + 0.5 * p.getCorrect());
        return Math.max(0.4, Math.min(3.0, factor));
    }

    /**
     * Som ovan; med {@code playerId} får spelarens eget namnkort större chans ({@link #OWN_CARD_FACTOR}), och
     * kort som barnet missat kommer oftare medan kort som barnet kan kommer mer sällan ({@link #progressFactor}).
     * Gäller slumpad ordning.
     */
    @Transactional(readOnly = true)
    public CardDto nextCard(String language, int level, Long excludeCardId, Collection<String> categories,
                            Map<Long, Integer> shownCounts, CardOrder order, Long playerId) {
        // "Alla" (inga valda kategorier) omfattar inte specialkategorin Bokstäver; den väljs uttryckligen.
        List<CardText> candidates = categories == null || categories.isEmpty()
                ? cardTexts.findByLanguageAndLevel(language, level).stream().filter(t -> !isLetterCard(t.getCard())).toList()
                : cardTexts.findByLanguageAndLevelAndCategories(language, level,
                categories.stream().map(c -> c.trim().toUpperCase(Locale.ROOT)).toList());
        if (candidates.isEmpty()) {
            throw new NotFoundException("Det finns inga kort för språk " + language + " och nivå " + level
                    + (categories == null || categories.isEmpty() ? "" : " i valda kategorier"));
        }
        if (order == CardOrder.SORTED) {
            return CardDto.from(nextInOrder(candidates, excludeCardId, language));
        }
        if (excludeCardId != null && candidates.size() > 1) {
            candidates = candidates.stream().filter(t -> !t.getCard().getId().equals(excludeCardId)).toList();
        }
        Map<Long, CardProgress> stats = playerId == null ? Map.of()
                : progress.findByPlayerId(playerId).stream()
                .collect(java.util.stream.Collectors.toMap(CardProgress::getCardId, p -> p));
        return CardDto.from(WeightedPicker.pick(candidates, t -> t.getCard().getId(), shownCounts,
                ThreadLocalRandom.current(),
                t -> progressFactor(stats.get(t.getCard().getId()))
                        * (playerId != null && playerId.equals(t.getCard().getPlayerId()) ? OWN_CARD_FACTOR : 1.0)));
    }

    /**
     * Antal kort per kategori (kod → antal) för språk och nivå, dvs. hur många kort nästa kort kan väljas bland
     * i varje kategori. Kategorier utan kort på nivån saknas i svaret.
     */
    @Transactional(readOnly = true)
    public Map<String, Long> cardCounts(String language, int level) {
        Map<String, Long> counts = new java.util.TreeMap<>();
        for (Object[] row : cardTexts.countByCategory(language, level)) {
            counts.put((String) row[0], ((Number) row[1]).longValue());
        }
        return counts;
    }

    static boolean isLetterCard(Card card) {
        return card.getCategory() != null && Category.LETTERS.equals(card.getCategory().getCode());
    }

    static CardText nextInOrder(List<CardText> candidates, Long currentCardId, String language) {
        Collator collator = Collator.getInstance("sv".equals(language) ? Locale.of("sv", "SE") : Locale.UK);
        collator.setStrength(Collator.SECONDARY);
        List<CardText> sorted = new ArrayList<>(candidates);
        sorted.sort(Comparator.comparing(CardText::getWord, collator)
                .thenComparing(t -> t.getCard().getId()));
        for (int i = 0; i < sorted.size(); i++) {
            if (sorted.get(i).getCard().getId().equals(currentCardId)) {
                return sorted.get((i + 1) % sorted.size());
            }
        }
        return sorted.getFirst();
    }

    /** Talade alternativ; spokenText (ett enda alternativ) räknas med för äldre klienter. */
    private static List<String> spokenAlternatives(AnswerRequest req) {
        List<String> spoken = new ArrayList<>();
        if (req.spokenAlternatives() != null) {
            req.spokenAlternatives().stream().filter(s -> s != null && !s.isBlank()).forEach(spoken::add);
        }
        if (req.spokenText() != null && !req.spokenText().isBlank()) {
            spoken.add(req.spokenText());
        }
        return spoken;
    }

    /**
     * Ledtråd: rätt alternativ plus (hint.image.count - 1) andra i slumpad ordning.
     * I TEXT-läge är alternativen bilder, i SYMBOL-läge ord. Alternativ från samma kategori
     * (t.ex. MAMMA, PAPPA, FARMOR) och närliggande nivå föredras. Inga två alternativ är lika.
     */
    @Transactional(readOnly = true)
    public List<HintOptionDto> hint(Long cardId, String language, CardMode mode) {
        CardText correct = cardTexts.findByCardIdAndLanguage(cardId, language)
                .orElseThrow(() -> new NotFoundException("Kort " + cardId + " finns inte för språk " + language));
        Card card = correct.getCard();
        boolean words = mode == CardMode.SYMBOL;
        Function<CardText, String> shown = words
                ? t -> WordMatcher.normalize(t.getWord())
                : t -> t.getCard().displayImage();

        // Bokstavskort får ledtrådar bara bland bokstavskort (olika bokstäver = olika begynnelsebokstäver på bilderna),
        // och vanliga kort aldrig bland bokstavskort.
        boolean letterCard = isLetterCard(card);
        List<CardText> others = new ArrayList<>(cardTexts.findByLanguage(language).stream()
                .filter(t -> !t.getCard().getId().equals(cardId))
                .filter(t -> isLetterCard(t.getCard()) == letterCard)
                .toList());
        Collections.shuffle(others);
        Long categoryId = card.getCategory().getId();
        others.sort(Comparator
                .comparingInt((CardText t) -> t.getCard().getCategory().getId().equals(categoryId) ? 0 : 1)
                .thenComparingInt(t -> t.getCard().distanceToLevel(card.lowestLevel())));

        int wanted = settings.hintImageCount();
        List<HintOptionDto> options = new ArrayList<>();
        options.add(option(correct, words));
        Set<String> used = new HashSet<>(Set.of(shown.apply(correct)));
        for (CardText t : others) {
            if (options.size() >= wanted) break;
            if (used.add(shown.apply(t))) {
                options.add(option(t, words));
            }
        }
        Collections.shuffle(options);
        return options;
    }

    private static HintOptionDto option(CardText t, boolean word) {
        return word
                ? new HintOptionDto(t.getCard().getId(), null, t.getWord())
                : new HintOptionDto(t.getCard().getId(), t.getCard().displayImage(), null);
    }

    /** Rättar ett svar (klick på ledtråd, inskrivet eller talat ord) och delar ut belöning vid behov. */
    public AnswerResult answer(AnswerRequest req) {
        CardText card = cardTexts.findByCardIdAndLanguage(req.cardId(), req.language())
                .orElseThrow(() -> new NotFoundException("Kort " + req.cardId() + " finns inte för språk " + req.language()));

        boolean correct;
        // Hur barnet svarade och vad det svarade, för loggen.
        String given;
        List<String> spoken = spokenAlternatives(req);
        int tolerance = settings.speechMaxDistance();
        if (req.selectedCardId() != null) {
            correct = req.selectedCardId().equals(req.cardId());
            given = "klick på kort " + req.selectedCardId();
        } else if (req.typedText() != null) {
            given = "skrivet '" + req.typedText() + "'";
            // Ord med högst två bokstäver (t.ex. ett bokstavskort "B") kräver exakt svar: en avvikelse på en bokstav
            // skulle annars godkänna vilken bokstav som helst.
            int typedTolerance = WordMatcher.normalize(card.getWord()).length() <= 2 ? 0 : tolerance;
            correct = PhoneticMatcher.matches(req.typedText(), card.getWord(), req.language(), typedTolerance)
                    || WordMatcher.matches(req.typedText(), card.getWord(), typedTolerance);
        } else if (!spoken.isEmpty()) {
            correct = SpokenAnswerMatcher.matches(spoken, card.getWord(), req.language(), tolerance);
            given = "talat " + spoken;
        } else {
            throw new IllegalArgumentException("selectedCardId, typedText eller spokenAlternatives måste anges");
        }

        if (req.playerId() == null) {
            log.info("Svar utan spelare: kort {} '{}' ({}), {} → {}",
                    req.cardId(), card.getWord(), req.language(), given, correct ? "rätt" : "fel");
            return new AnswerResult(correct, 0, 0, null);
        }
        Player player = players.findById(req.playerId())
                .orElseThrow(() -> new NotFoundException("Användare " + req.playerId() + " finns inte"));
        access.requireCanActAs(player);

        CardProgress cardProgress = progress.findByPlayerIdAndCardId(player.getId(), req.cardId())
                .orElseGet(() -> new CardProgress(player.getId(), req.cardId()));
        cardProgress.record(correct);
        progress.save(cardProgress);

        RewardDto earned = null;
        // Ett kort man gått tillbaka till och redan klarat räknas inte igen, så att samma present inte kan tjänas två gånger.
        boolean counts = !Boolean.TRUE.equals(req.repeat());
        if (correct && counts && player.getRewardEvery() > 0) {
            player.setCorrectSinceReward(player.getCorrectSinceReward() + 1);
            if (player.getCorrectSinceReward() >= player.getRewardEvery()) {
                player.setCorrectSinceReward(0);
                earned = awardRandomReward(player, req.language());
            }
        }
        log.info("Svar: spelare {} '{}', kort {} '{}' ({}), {} → {}{}, kortet totalt {} rätt/{} fel, stjärnor {}/{}{}",
                player.getId(), player.getName(), req.cardId(), card.getWord(), req.language(), given,
                correct ? "rätt" : "fel", counts ? "" : " (redan klarat, räknas inte)",
                cardProgress.getCorrect(), cardProgress.getWrong(),
                player.getCorrectSinceReward(), player.getRewardEvery(),
                earned == null ? "" : ", present: " + earned.name());
        return new AnswerResult(correct, player.getCorrectSinceReward(), player.getRewardEvery(), earned);
    }

    private RewardDto awardRandomReward(Player player, String language) {
        List<Reward> all = rewards.findAll();
        if (all.isEmpty()) {
            return null;
        }
        Reward reward = all.get(ThreadLocalRandom.current().nextInt(all.size()));
        PlayerReward saved = playerRewards.save(new PlayerReward(player, reward));
        return RewardDto.from(saved, language);
    }
}
