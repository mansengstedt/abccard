package com.ment.abccard.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.Map;

/**
 * Ett kort att ladda in. Kategori är valfri (default OTHER). Exempel:
 * <pre>{ "level": 1, "category": "NATURE", "image": "☀️", "words": { "sv": "SOL", "en": "SUN" } }</pre>
 * Ett foto laddas upp separat med PUT /api/cards/{id}/photo.
 */
public record CardImportRequest(
        @Min(1) @Max(5) int level,
        String category,
        @NotBlank String image,
        @NotEmpty Map<String, String> words) {
}
