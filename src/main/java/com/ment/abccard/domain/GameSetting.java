package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Konfigurerbara spelparametrar, t.ex. antal ledtrådsbilder. */
@Entity
@Table(name = "game_setting")
@Getter
@Setter
@NoArgsConstructor
public class GameSetting {

    @Id
    @Column(name = "setting_key", length = 100)
    private String key;

    @Column(name = "setting_value", nullable = false)
    private String value;

    @Column(length = 500)
    private String description;
}
