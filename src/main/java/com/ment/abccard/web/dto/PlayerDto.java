package com.ment.abccard.web.dto;

import com.ment.abccard.domain.InputMode;
import com.ment.abccard.domain.CardMode;
import com.ment.abccard.domain.CardOrder;
import com.ment.abccard.domain.Category;
import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.RewardWorld;

import java.util.Comparator;
import java.util.List;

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
        boolean admin,
        // Valda kategorikoder. Tom lista = alla.
        List<String> categories,
        CardMode cardMode,
        // Slumpad eller sorterad (bokstavsordning) visning av korten.
        CardOrder cardOrder,
        // Uppspelning: sekunder för framsidan respektive det vända kortet.
        int playFrontSeconds,
        int playBackSeconds,
        /** Presentvärlden barnet har valt. */
        RewardWorld rewardWorld,
        /** Kortets kategori visas uppe i vänstra hörnet på kortet. */
        boolean showCardCategory) {

    public static PlayerDto from(Player p) {
        return new PlayerDto(p.getId(), p.getName(), p.getAvatar(), p.hasPhoto(), p.getLanguage(), p.getLevel(),
                p.isSoundEnabled(), p.getInputMode(), p.getRewardEvery(), p.getCorrectSinceReward(), p.isAdmin(),
                p.getCategories().stream()
                        .sorted(Comparator.comparingInt(Category::getSortOrder))
                        .map(Category::getCode)
                        .toList(),
                p.getCardMode(),
                p.getCardOrder(),
                p.getPlayFrontSeconds(),
                p.getPlayBackSeconds(),
                p.getRewardWorld(),
                p.isShowCardCategory());
    }
}
