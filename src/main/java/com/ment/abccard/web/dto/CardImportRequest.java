package com.ment.abccard.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.Map;

/**
 * Ett kort att ladda in. Exempel:
 * <pre>{ "level": 1, "image": "☀️", "words": { "sv": "SOL", "en": "SUN" } }</pre>
 */
public record CardImportRequest(
        @Min(1) @Max(5) int level,
        @NotBlank String image,
        @NotEmpty Map<String, String> words) {
}
