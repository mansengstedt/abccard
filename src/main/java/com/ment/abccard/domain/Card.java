package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "card")
@Getter
@Setter
@NoArgsConstructor
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Svårighetsnivå 1-5. */
    @Column(nullable = false)
    private int level;

    /** Emoji eller URL/sökväg till en bild. Visas på kortets baksida och som ledtrådsbild. */
    @Column(nullable = false, length = 500)
    private String image;

    @OneToMany(mappedBy = "card", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardText> texts = new ArrayList<>();

    public void putText(String language, String word) {
        Optional<CardText> existing = texts.stream().filter(t -> t.getLanguage().equals(language)).findFirst();
        if (existing.isPresent()) {
            existing.get().setWord(word);
        } else {
            CardText text = new CardText();
            text.setCard(this);
            text.setLanguage(language);
            text.setWord(word);
            texts.add(text);
        }
    }
}
