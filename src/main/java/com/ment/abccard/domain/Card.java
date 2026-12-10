package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;

@Entity
@Table(name = "card")
@Getter
@Setter
@NoArgsConstructor
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Nivåer 1-5 som kortet ingår i; ett kort kan ingå i flera, t.ex. 1, 2 och 3. */
    @ElementCollection
    @CollectionTable(name = "card_level", joinColumns = @JoinColumn(name = "card_id"))
    @Column(name = "level", nullable = false)
    @BatchSize(size = 100)
    private Set<Integer> levels = new TreeSet<>();

    /** Emoji eller URL/sökväg till en bild. Används när kortet inte har något uppladdat foto. */
    @Column(nullable = false, length = 500)
    private String image;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Satt när ett foto är uppladdat (se {@link CardPhoto}); används även för att bryta cache. */
    @Column(name = "photo_updated_at")
    private Instant photoUpdatedAt;

    /**
     * Satt för ett spelarkort (kategorin Speldeltagare): kortet visar spelarens namn och foto och hålls i synk med
     * spelaren av PlayerCardService. Ett spelarkort ändras inte i kortadministrationen.
     */
    @Column(name = "player_id", unique = true)
    private Long playerId;

    @OneToMany(mappedBy = "card", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CardText> texts = new ArrayList<>();

    /** Ersätter kortets nivåer. Minst en nivå 1-5 krävs. */
    public void replaceLevels(Collection<Integer> newLevels) {
        if (newLevels == null || newLevels.isEmpty()) {
            throw new IllegalArgumentException("Kortet måste ha minst en nivå");
        }
        for (Integer l : newLevels) {
            if (l == null || l < 1 || l > 5) {
                throw new IllegalArgumentException("Nivå måste vara 1-5: " + l);
            }
        }
        levels.clear();
        levels.addAll(newLevels);
    }

    /** Kortets nivå närmast {@code level}, används för att välja passande ledtrådar. */
    public int distanceToLevel(int level) {
        return levels.stream().mapToInt(l -> Math.abs(l - level)).min().orElse(5);
    }

    public int lowestLevel() {
        return levels.stream().mapToInt(Integer::intValue).min().orElse(0);
    }

    public boolean hasPhoto() {
        return photoUpdatedAt != null;
    }

    public boolean isPlayerCard() {
        return playerId != null;
    }

    /**
     * Bilden som visas i spelet: uppladdat foto om det finns, annars emoji/URL. Ett spelarkort visar spelarens
     * foto (photoUpdatedAt är då tidpunkten då spelarens foto senast ändrades och bryter webbläsarens cache).
     */
    public String displayImage() {
        if (!hasPhoto()) {
            return image;
        }
        String base = isPlayerCard() ? "/api/players/" + playerId : "/api/cards/" + id;
        return base + "/photo?v=" + photoUpdatedAt.toEpochMilli();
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
