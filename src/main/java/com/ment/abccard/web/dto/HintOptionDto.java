package com.ment.abccard.web.dto;

/**
 * Ett ledtrådsalternativ. I TEXT-läge visas bilder (word = null), i SYMBOL-läge ord (image = null),
 * så att det som ska gissas inte avslöjas.
 */
public record HintOptionDto(Long cardId, String image, String word) {
}
