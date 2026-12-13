package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardMode;
import com.ment.abccard.domain.CardOrder;
import com.ment.abccard.domain.RewardWorld;
import com.ment.abccard.domain.InputMode;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.PlayerDto;

import java.util.List;
import java.util.Map;

/** Gemensamma testobjekt för controllertesterna. */
final class TestData {

    private TestData() {
    }

    static PlayerDto player(long id, String name) {
        return new PlayerDto(id, name, "🦊", false, "sv", 1, true, InputMode.CLICK, 3, 0, false, List.of(),
                CardMode.TEXT, CardOrder.RANDOM, 3, 2, RewardWorld.GARDEN, true);
    }

    static PlayerDto admin(long id) {
        return new PlayerDto(id, "Admin", "🔑", false, "sv", 1, true, InputMode.CLICK, 3, 0, true, List.of(),
                CardMode.TEXT, CardOrder.RANDOM, 3, 2, RewardWorld.GARDEN, true);
    }

    static CardAdminDto card(long id, String sv, String en) {
        return new CardAdminDto(id, List.of(1, 2), "NATURE", "☀️", "☀️", false, Map.of("sv", sv, "en", en), null);
    }
}
