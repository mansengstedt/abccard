package com.ment.abccard.web.dto;

import com.ment.abccard.domain.CardOrder;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.List;
import java.util.Map;

/**
 * Begäran om nästa kort.
 *
 * @param excludeCardId kortet som visas nu (visas inte två gånger i rad om det finns fler)
 * @param categories    kategorikoder; tom/null = alla
 * @param shownCounts   kort-id → antal gånger kortet visats i sessionen; ju fler, desto mindre chans
 * @param order         RANDOM (standard om null) eller SORTED (nästa kort i bokstavsordning efter excludeCardId)
 * @param playerId      spelaren som spelar; dess eget namnkort får större chans vid slumpad ordning
 */
public record NextCardRequest(
        @NotNull @Pattern(regexp = "sv|en") String language,
        @Min(1) @Max(5) int level,
        Long excludeCardId,
        List<String> categories,
        Map<Long, Integer> shownCounts,
        CardOrder order,
        Long playerId) {
}
