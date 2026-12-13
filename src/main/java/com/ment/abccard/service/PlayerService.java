package com.ment.abccard.service;

import com.ment.abccard.domain.Category;
import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.repository.PlayerRewardRepository;
import com.ment.abccard.security.AccessGuard;
import com.ment.abccard.web.dto.PlayerDto;
import com.ment.abccard.web.dto.PlayerSettingsRequest;
import com.ment.abccard.web.dto.RewardDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Set;

@Slf4j
@Service
@Transactional
public class PlayerService {

    private final PlayerRepository players;
    private final PlayerRewardRepository playerRewards;
    private final SettingsService settings;
    private final AccessGuard access;
    private final CategoryService categories;
    private final PlayerCardService playerCards;

    public PlayerService(PlayerRepository players, PlayerRewardRepository playerRewards, SettingsService settings,
                         AccessGuard access, CategoryService categories, PlayerCardService playerCards) {
        this.playerCards = playerCards;
        this.players = players;
        this.playerRewards = playerRewards;
        this.settings = settings;
        this.access = access;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<PlayerDto> list() {
        return players.findAllByOrderByCreatedAtAsc().stream().map(PlayerDto::from).toList();
    }

    public PlayerDto create(String name, String avatar, byte[] photo, String photoContentType) {
        // Administratörer räknas inte in i max antal spelare.
        if (players.countByRole(Role.PLAYER) >= settings.maxPlayers()) {
            throw new ConflictException("Max antal användare (" + settings.maxPlayers() + ") är redan skapade");
        }
        Player p = new Player();
        p.setName(name.trim());
        p.setAvatar(avatar);
        p.setRewardEvery(settings.defaultRewardEvery());
        setPhoto(p, photo, photoContentType);
        Player saved = players.save(p);
        playerCards.sync(saved, true);
        log.info("Ny spelare skapad: id={}, namn='{}', foto={}", saved.getId(), saved.getName(), photo != null);
        return PlayerDto.from(saved);
    }

    public PlayerDto update(Long id, PlayerSettingsRequest req) {
        Player p = get(id);
        access.requireCanActAs(p);
        if (req.name() != null) p.setName(req.name().trim());
        if (req.avatar() != null) p.setAvatar(req.avatar());
        if (req.name() != null || req.avatar() != null) playerCards.sync(p, false);
        if (req.language() != null) p.setLanguage(req.language());
        if (req.level() != null) p.setLevel(req.level());
        if (req.soundEnabled() != null) p.setSoundEnabled(req.soundEnabled());
        if (req.inputMode() != null) p.setInputMode(req.inputMode());
        if (req.cardMode() != null) p.setCardMode(req.cardMode());
        if (req.cardOrder() != null) p.setCardOrder(req.cardOrder());
        if (req.playFrontSeconds() != null) p.setPlayFrontSeconds(req.playFrontSeconds());
        if (req.playBackSeconds() != null) p.setPlayBackSeconds(req.playBackSeconds());
        if (req.rewardWorld() != null) p.setRewardWorld(req.rewardWorld());
        if (req.showCardCategory() != null) p.setShowCardCategory(req.showCardCategory());
        if (req.rewardEvery() != null) {
            p.setRewardEvery(req.rewardEvery());
            p.setCorrectSinceReward(0);
        }
        if (req.categories() != null) {
            Set<Category> selected = categories.resolve(req.categories());
            p.getCategories().clear();
            // Alla valda = inget filter, så att nya kategorier automatiskt kommer med.
            if (selected.size() < categories.count()) {
                p.getCategories().addAll(selected);
            }
        }
        return PlayerDto.from(p);
    }

    /** Byt profilbild. Ett barns bild kan bytas av vem som helst, en administratörs bara av inloggad admin. */
    public PlayerDto updatePhoto(Long id, byte[] photo, String contentType) {
        if (photo == null || photo.length == 0) {
            throw new IllegalArgumentException("Fotot saknas");
        }
        Player p = get(id);
        access.requireCanActAs(p);
        setPhoto(p, photo, contentType);
        playerCards.sync(p, true);
        return PlayerDto.from(p);
    }

    /** Ta bort fotot och använd figuren (avatar) i stället. */
    public PlayerDto deletePhoto(Long id) {
        Player p = get(id);
        access.requireCanActAs(p);
        p.clearPhoto();
        playerCards.sync(p, true);
        return PlayerDto.from(p);
    }

    @Transactional(readOnly = true)
    public Player getWithPhoto(Long id) {
        return get(id);
    }

    /** Bara administratör (se SecurityConfig). En administratör kan inte ta bort sig själv. */
    public void delete(Long id) {
        access.requireAdmin();
        if (Objects.equals(access.currentAdminId().orElse(null), id)) {
            throw new ConflictException("Du kan inte ta bort dig själv");
        }
        Player p = get(id);
        if (p.isAdmin() && players.countByRole(Role.ADMIN) <= 1) {
            throw new ConflictException("Den sista administratören kan inte tas bort");
        }
        players.delete(p);
        log.info("Spelare borttagen: id={}, namn='{}', roll={}, av administratör id={}",
                p.getId(), p.getName(), p.getRole(), access.currentAdminId().orElse(null));
    }

    @Transactional(readOnly = true)
    public List<RewardDto> rewards(Long id, String language) {
        get(id);
        return playerRewards.findByPlayerId(id).stream().map(pr -> RewardDto.from(pr, language)).toList();
    }

    /**
     * Nollställer spelarens presenter och räknaren mot nästa present. Som övriga inställningar kräver det
     * ingen inloggning för barn, men en administratörs profil kräver inloggad administratör.
     */
    public PlayerDto resetRewards(Long id) {
        Player p = get(id);
        access.requireCanActAs(p);
        playerRewards.deleteByPlayerId(id);
        p.setCorrectSinceReward(0);
        return PlayerDto.from(p);
    }

    Player get(Long id) {
        return players.findById(id).orElseThrow(() -> new NotFoundException("Användare " + id + " finns inte"));
    }

    private static void setPhoto(Player p, byte[] photo, String contentType) {
        if (photo == null || photo.length == 0) {
            return;
        }
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Fotot måste vara en bild");
        }
        p.setPhoto(photo);
        p.setPhotoContentType(contentType);
    }
}
