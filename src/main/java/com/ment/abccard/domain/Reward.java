package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Ett föremål (t.ex. en glass) som barnet får behålla efter ett antal rätt svar. */
@Entity
@Table(name = "reward")
@Getter
@Setter
@NoArgsConstructor
public class Reward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String image;

    @Column(name = "name_sv", nullable = false, length = 100)
    private String nameSv;

    @Column(name = "name_en", nullable = false, length = 100)
    private String nameEn;

    public String name(String language) {
        return "en".equals(language) ? nameEn : nameSv;
    }
}
