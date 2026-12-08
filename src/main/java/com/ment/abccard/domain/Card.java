package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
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

    /** Emoji eller URL/sökväg till en bild. Används när kortet inte har något uppladdat foto. */
    @Column(nullable = false, length = 500)
    private String image;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Satt när ett foto är uppladdat (se {@link CardPhoto}); används även för att bryta cache. */
    @Column(name = "photo_updated_at")
    private Instant photoUpdatedAt;

    @OneToMany(mappedBy = "card", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardText> texts = new ArrayList<>();

    public boolean hasPhoto() {
        return photoUpdatedAt != null;
    }

    /** Bilden som visas i spelet: uppladdat foto om det finns, annars emoji/URL. */
    public String displayImage() {
        return hasPhoto() ? "/api/cards/" + id + "/photo?v=" + photoUpdatedAt.toEpochMilli() : image;
    }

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
