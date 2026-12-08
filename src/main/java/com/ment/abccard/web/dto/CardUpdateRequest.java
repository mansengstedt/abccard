package com.ment.abccard.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.util.Map;

/** Alla fält är valfria; bara de som skickas ändras. Ett tomt ord tar bort språket. */
public record CardUpdateRequest(
        @Min(1) @Max(5) Integer level,
        String category,
        @Size(min = 1, max = 500) String image,
        Map<String, String> words) {
}
