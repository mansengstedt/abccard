package com.ment.abccard.service;

import com.ment.abccard.domain.CardText;
import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.PlayerReward;
import com.ment.abccard.domain.Reward;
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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
@Transactional
public class GameService {

    private final CardTextRepository cardTexts;
    private final PlayerRepository players;
    private final RewardRepository rewards;
    private final PlayerRewardRepository playerRewards;
    private final SettingsService settings;
    private final AccessGuard access;

    public GameService(CardTextRepository cardTexts, PlayerRepository players, RewardRepository rewards,
                       PlayerRewardRepository playerRewards, SettingsService settings, AccessGuard access) {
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
        List<CardText> candidates = categories == null || categories.isEmpty()
                ? cardTexts.findByLanguageAndLevel(language, level)
                : cardTexts.findByLanguageAndLevelAndCategories(language, level,
                categories.stream().map(c -> c.trim().toUpperCase(Locale.ROOT)).toList());
        if (candidates.isEmpty()) {
            throw new NotFoundException("Det finns inga kort för språk " + language + " och nivå " + level
                    + (categories == null || categories.isEmpty() ? "" : " i valda kategorier"));
        }
        if (excludeCardId != null && candidates.size() > 1) {
            candidates = candidates.stream().filter(t -> !t.getCard().getId().equals(excludeCardId)).toList();
        }
        return CardDto.from(candidates.get(ThreadLocalRandom.current().nextInt(candidates.size())));
    }

    /**
     * Ledtråd: rätt bild plus (hint.image.count - 1) andra bilder i slumpad ordning.
     * Distraktorer från samma nivå föredras.
     */
    @Transactional(readOnly = true)
    public List<HintOptionDto> hint(Long cardId, String language) {
        CardText correct = cardTexts.findByCardIdAndLanguage(cardId, language)
                .orElseThrow(() -> new NotFoundException("Kort " + cardId + " finns inte för språk " + language));
        int level = correct.getCard().getLevel();
        String correctImage = correct.getCard().displayImage();

        List<CardText> others = new ArrayList<>(cardTexts.findByLanguage(language).stream()
                .filter(t -> !t.getCard().getId().equals(cardId))
                .filter(t -> !Objects.equals(t.getCard().displayImage(), correctImage))
                .toList());
        Collections.shuffle(others);
        others.sort(Comparator.comparingInt(t -> Math.abs(t.getCard().getLevel() - level)));

        int wanted = settings.hintImageCount() - 1;
        List<HintOptionDto> options = new ArrayList<>();
        options.add(new HintOptionDto(cardId, correctImage));
        Set<String> usedImages = new HashSet<>(Set.of(correctImage));
        for (CardText t : others) {
            if (options.size() > wanted) break;
            if (usedImages.add(t.getCard().displayImage())) {
                options.add(new HintOptionDto(t.getCard().getId(), t.getCard().displayImage()));
            }
        }
        Collections.shuffle(options);
        return options;
    }

    /** Rättar ett svar (klick på bild eller talat ord) och delar ut belöning vid behov. */
    public AnswerResult answer(AnswerRequest req) {
        CardText card = cardTexts.findByCardIdAndLanguage(req.cardId(), req.language())
                .orElseThrow(() -> new NotFoundException("Kort " + req.cardId() + " finns inte för språk " + req.language()));

        boolean correct;
        if (req.selectedCardId() != null) {
            correct = req.selectedCardId().equals(req.cardId());
        } else if (req.spokenText() != null) {
            correct = WordMatcher.matches(req.spokenText(), card.getWord(), settings.speechMaxDistance());
        } else {
            throw new IllegalArgumentException("Antingen selectedCardId eller spokenText måste anges");
        }

        if (req.playerId() == null) {
            return new AnswerResult(correct, 0, 0, null);
        }
        Player player = players.findById(req.playerId())
                .orElseThrow(() -> new NotFoundException("Användare " + req.playerId() + " finns inte"));
        access.requireCanActAs(player);

        RewardDto earned = null;
        if (correct && player.getRewardEvery() > 0) {
            player.setCorrectSinceReward(player.getCorrectSinceReward() + 1);
            if (player.getCorrectSinceReward() >= player.getRewardEvery()) {
                player.setCorrectSinceReward(0);
                earned = awardRandomReward(player, req.language());
            }
        }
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
