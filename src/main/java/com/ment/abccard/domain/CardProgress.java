package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** Antal rätt och fel svar för ett barn på ett kort. Styr hur ofta kortet slumpas fram. */
@Entity
@Table(name = "card_progress")
@Getter
@Setter
@NoArgsConstructor
public class CardProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "player_id", nullable = false)
    private Long playerId;

    @Column(name = "card_id", nullable = false)
    private Long cardId;

    @Column(nullable = false)
    private int correct;

    @Column(nullable = false)
    private int wrong;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public CardProgress(Long playerId, Long cardId) {
        this.playerId = playerId;
        this.cardId = cardId;
        this.updatedAt = Instant.now();
    }

    public void record(boolean wasCorrect) {
        if (wasCorrect) {
            correct++;
        } else {
            wrong++;
        }
        updatedAt = Instant.now();
    }
}
