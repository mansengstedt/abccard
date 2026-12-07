package com.ment.abccard.web.dto;

/** En ledtrådsbild. Ordet skickas inte med så att svaret inte avslöjas. */
public record HintOptionDto(Long cardId, String image) {
}
