package com.ment.abccard.web.dto;

import com.ment.abccard.domain.CardMode;
import com.ment.abccard.domain.CardOrder;
import com.ment.abccard.domain.RewardWorld;
import com.ment.abccard.domain.InputMode;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Alla fält är valfria; bara de som skickas uppdateras. */
public record PlayerSettingsRequest(
        @Size(min = 1, max = 50) String name,
        @Size(max = 32) String avatar,
        @Pattern(regexp = "sv|en") String language,
        @Min(1) @Max(5) Integer level,
        Boolean soundEnabled,
        InputMode inputMode,
        @Min(0) @Max(50) Integer rewardEvery,
        // Kategorikoder att visa. Tom lista = alla kategorier. null = oförändrat.
        List<String> categories,
        CardMode cardMode,
        CardOrder cardOrder,
        @Min(1) @Max(30) Integer playFrontSeconds,
        @Min(1) @Max(30) Integer playBackSeconds,
        RewardWorld rewardWorld,
        Boolean showCardCategory) {
}
