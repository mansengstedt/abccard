package com.ment.abccard.repository;

import com.ment.abccard.domain.CardProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CardProgressRepository extends JpaRepository<CardProgress, Long> {

    List<CardProgress> findByPlayerId(Long playerId);

    Optional<CardProgress> findByPlayerIdAndCardId(Long playerId, Long cardId);
}
