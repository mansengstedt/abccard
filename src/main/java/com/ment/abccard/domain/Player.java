package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "player")
@Getter
@Setter
@NoArgsConstructor
public class Player {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    /** Emoji som används om inget foto finns. */
    @Column(length = 32)
    private String avatar;

    @Column(name = "photo")
    private byte[] photo;

    @Column(name = "photo_content_type", length = 100)
    private String photoContentType;

    @Column(nullable = false, length = 5)
    private String language = "sv";

    @Column(nullable = false)
    private int level = 1;

    @Column(name = "sound_enabled", nullable = false)
    private boolean soundEnabled = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "input_mode", nullable = false, length = 10)
    private InputMode inputMode = InputMode.CLICK;

    /** Antal rätt svar innan en belöning ges. 0 = inga belöningar. */
    @Column(name = "reward_every", nullable = false)
    private int rewardEvery = 3;

    @Column(name = "correct_since_reward", nullable = false)
    private int correctSinceReward;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Role role = Role.PLAYER;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_mode", nullable = false, length = 10)
    private CardMode cardMode = CardMode.TEXT;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_order", nullable = false, length = 10)
    private CardOrder cardOrder = CardOrder.RANDOM;

    /** Uppspelning: sekunder som kortet visas innan det vänds. */
    @Column(name = "play_front_seconds", nullable = false)
    private int playFrontSeconds = 3;

    /** Uppspelning: sekunder som det vända kortet visas innan nästa kort. */
    @Column(name = "play_back_seconds", nullable = false)
    private int playBackSeconds = 2;

    /** Presentvärlden barnet har valt. */
    @Enumerated(EnumType.STRING)
    @Column(name = "reward_world", nullable = false, length = 10)
    private RewardWorld rewardWorld = RewardWorld.GARDEN;

    /** Visa kortets kategori (symbol) uppe i vänstra hörnet på kortet. */
    @Column(name = "show_card_category", nullable = false)
    private boolean showCardCategory = true;

    /** Lösenordshash (bara för administratörer). */
    @Column(name = "password_hash")
    private String passwordHash;

    /** Valda kategorier. Tom mängd = alla kategorier (default). */
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "player_category",
            joinColumns = @JoinColumn(name = "player_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id"))
    private Set<Category> categories = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public boolean hasPhoto() {
        return photoContentType != null;
    }

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    public void clearPhoto() {
        photo = null;
        photoContentType = null;
    }
}
