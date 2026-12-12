package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Kortkategori, t.ex. Djur, Natur, Mat. */
@Entity
@Table(name = "category")
@Getter
@Setter
@NoArgsConstructor
public class Category {

    /** Kategorin för spelarkort (ett kort per barn, se PlayerCardService). */
    public static final String PLAYERS = "PLAYERS";

    /**
     * Specialkategorin Bokstäver: varje kort är en enda bokstav och bilden börjar på bokstaven. Ingår inte i "Alla",
     * och ledtrådar för bokstavskort hämtas bara bland bokstavskorten (och omvänt).
     */
    public static final String LETTERS = "LETTERS";

    public static final String OTHER = "OTHER";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(name = "name_sv", nullable = false, length = 100)
    private String nameSv;

    @Column(name = "name_en", nullable = false, length = 100)
    private String nameEn;

    /** Symbol (emoji) som visas i stället för namnet, t.ex. 🐾 för Djur. */
    @Column(nullable = false, length = 32)
    private String icon;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public String name(String language) {
        return "en".equals(language) ? nameEn : nameSv;
    }
}
