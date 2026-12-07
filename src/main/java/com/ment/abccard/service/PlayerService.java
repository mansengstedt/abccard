package com.ment.abccard.service;

import com.ment.abccard.domain.Player;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.repository.PlayerRewardRepository;
import com.ment.abccard.web.dto.PlayerDto;
import com.ment.abccard.web.dto.PlayerSettingsRequest;
import com.ment.abccard.web.dto.RewardDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PlayerService {

    private final PlayerRepository players;
    private final PlayerRewardRepository playerRewards;
    private final SettingsService settings;

    public PlayerService(PlayerRepository players, PlayerRewardRepository playerRewards, SettingsService settings) {
        this.players = players;
        this.playerRewards = playerRewards;
        this.settings = settings;
    }

    @Transactional(readOnly = true)
    public List<PlayerDto> list() {
        return players.findAllByOrderByCreatedAtAsc().stream().map(PlayerDto::from).toList();
    }

    public PlayerDto create(String name, String avatar, byte[] photo, String photoContentType) {
        if (players.count() >= settings.maxPlayers()) {
            throw new ConflictException("Max antal användare (" + settings.maxPlayers() + ") är redan skapade");
        }
        Player p = new Player();
        p.setName(name.trim());
        p.setAvatar(avatar);
        p.setRewardEvery(settings.defaultRewardEvery());
        setPhoto(p, photo, photoContentType);
        return PlayerDto.from(players.save(p));
    }

    public PlayerDto update(Long id, PlayerSettingsRequest req) {
        Player p = get(id);
        if (req.name() != null) p.setName(req.name().trim());
        if (req.avatar() != null) p.setAvatar(req.avatar());
        if (req.language() != null) p.setLanguage(req.language());
        if (req.level() != null) p.setLevel(req.level());
        if (req.soundEnabled() != null) p.setSoundEnabled(req.soundEnabled());
        if (req.inputMode() != null) p.setInputMode(req.inputMode());
        if (req.rewardEvery() != null) {
            p.setRewardEvery(req.rewardEvery());
            p.setCorrectSinceReward(0);
        }
        return PlayerDto.from(p);
    }

    public PlayerDto updatePhoto(Long id, byte[] photo, String contentType) {
        Player p = get(id);
        setPhoto(p, photo, contentType);
        return PlayerDto.from(p);
    }

    @Transactional(readOnly = true)
    public Player getWithPhoto(Long id) {
        return get(id);
    }

    public void delete(Long id) {
        players.delete(get(id));
    }

    @Transactional(readOnly = true)
    public List<RewardDto> rewards(Long id, String language) {
        get(id);
        return playerRewards.findByPlayerId(id).stream().map(pr -> RewardDto.from(pr, language)).toList();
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
