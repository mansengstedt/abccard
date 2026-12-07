package com.ment.abccard.web.dto;

import com.ment.abccard.domain.PlayerReward;

import java.time.Instant;

public record RewardDto(Long id, String image, String name, Instant earnedAt) {

    public static RewardDto from(PlayerReward pr, String language) {
        return new RewardDto(pr.getId(), pr.getReward().getImage(), pr.getReward().name(language), pr.getEarnedAt());
    }
}
