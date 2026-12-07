package com.ment.abccard.service;

import com.ment.abccard.domain.GameSetting;
import com.ment.abccard.repository.GameSettingRepository;
import com.ment.abccard.web.dto.GameSettingsDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class SettingsService {

    public static final String HINT_IMAGE_COUNT = "hint.image.count";
    public static final String SPEECH_MAX_DISTANCE = "speech.max.distance";
    public static final String REWARD_DEFAULT_EVERY = "reward.default.every";
    public static final String PLAYER_MAX_COUNT = "player.max.count";

    private final GameSettingRepository repository;

    public SettingsService(GameSettingRepository repository) {
        this.repository = repository;
    }

    public int getInt(String key, int defaultValue) {
        return repository.findById(key)
                .map(GameSetting::getValue)
                .map(String::trim)
                .map(v -> {
                    try {
                        return Integer.parseInt(v);
                    } catch (NumberFormatException e) {
                        return defaultValue;
                    }
                })
                .orElse(defaultValue);
    }

    public int hintImageCount() {
        return Math.max(2, getInt(HINT_IMAGE_COUNT, 3));
    }

    public int speechMaxDistance() {
        return Math.max(0, getInt(SPEECH_MAX_DISTANCE, 1));
    }

    public int defaultRewardEvery() {
        return Math.max(0, getInt(REWARD_DEFAULT_EVERY, 3));
    }

    public int maxPlayers() {
        return Math.max(1, getInt(PLAYER_MAX_COUNT, 5));
    }

    public GameSettingsDto current() {
        return new GameSettingsDto(hintImageCount(), speechMaxDistance(), defaultRewardEvery(), maxPlayers());
    }
}
