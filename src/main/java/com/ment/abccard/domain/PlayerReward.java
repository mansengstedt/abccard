package com.ment.abccard.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "player_reward")
@Getter
@Setter
@NoArgsConstructor
public class PlayerReward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reward_id", nullable = false)
    private Reward reward;

    @Column(name = "earned_at", nullable = false)
    private Instant earnedAt;

    public PlayerReward(Player player, Reward reward) {
        this.player = player;
        this.reward = reward;
        this.earnedAt = Instant.now();
    }
}
