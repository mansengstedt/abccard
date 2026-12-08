package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Uppladdat foto till ett kort. Ligger i en egen tabell så att bilddata inte läses
 * varje gång kort hämtas (t.ex. till ledtrådar).
 */
@Entity
@Table(name = "card_photo")
@Getter
@Setter
@NoArgsConstructor
public class CardPhoto {

    @Id
    @Column(name = "card_id")
    private Long cardId;

    @Column(nullable = false)
    private byte[] photo;

    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    public CardPhoto(Long cardId, byte[] photo, String contentType) {
        this.cardId = cardId;
        this.photo = photo;
        this.contentType = contentType;
    }
}
