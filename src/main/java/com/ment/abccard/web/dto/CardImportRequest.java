package com.ment.abccard.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.Map;

/**
 * Ett kort att ladda in. Nivåer anges med {@code levels} (ett kort kan ingå i flera nivåer);
 * {@code level} finns kvar för enkla kort med en nivå. Kategori är valfri (default OTHER). Exempel:
 * <pre>{ "levels": [1, 2, 3], "category": "FAMILY", "image": "👩", "words": { "sv": "MAMMA", "en": "MUM" } }</pre>
 * Ett foto laddas upp separat med PUT /api/cards/{id}/photo.
 */
public record CardImportRequest(
        List<@Min(1) @Max(5) Integer> levels,
        @Min(1) @Max(5) Integer level,
        String category,
        @NotBlank String image,
        @NotEmpty Map<String, String> words) {

    public List<Integer> effectiveLevels() {
        if (levels != null && !levels.isEmpty()) return levels;
        return level != null ? List.of(level) : List.of();
    }
}
