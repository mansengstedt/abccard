package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Ordet på ett kort för ett visst språk (sv/en). */
@Entity
@Table(name = "card_text")
@Getter
@Setter
@NoArgsConstructor
public class CardText {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;

    @Column(nullable = false, length = 5)
    private String language;

    @Column(nullable = false, length = 100)
    private String word;
}
