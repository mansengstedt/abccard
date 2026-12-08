package com.ment.abccard.repository;

import com.ment.abccard.domain.PlayerReward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PlayerRewardRepository extends JpaRepository<PlayerReward, Long> {

    @Query("select pr from PlayerReward pr join fetch pr.reward where pr.player.id = :playerId order by pr.earnedAt")
    List<PlayerReward> findByPlayerId(@Param("playerId") Long playerId);

    @Modifying
    @Query("delete from PlayerReward pr where pr.player.id = :playerId")
    int deleteByPlayerId(@Param("playerId") Long playerId);
}
