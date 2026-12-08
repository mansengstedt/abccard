package com.ment.abccard.web.dto;

import com.ment.abccard.domain.InputMode;
import com.ment.abccard.domain.Player;

public record PlayerDto(
        Long id,
        String name,
        String avatar,
        boolean hasPhoto,
        String language,
        int level,
        boolean soundEnabled,
        InputMode inputMode,
        int rewardEvery,
        int correctSinceReward,
        boolean admin) {

    public static PlayerDto from(Player p) {
        return new PlayerDto(p.getId(), p.getName(), p.getAvatar(), p.hasPhoto(), p.getLanguage(), p.getLevel(),
                p.isSoundEnabled(), p.getInputMode(), p.getRewardEvery(), p.getCorrectSinceReward(), p.isAdmin());
    }
}
