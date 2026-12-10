package com.ment.abccard.repository;

import com.ment.abccard.domain.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Long> {

    @Query("select distinct c from Card c join fetch c.category left join fetch c.texts order by c.id")
    List<Card> findAllWithTexts();

    Optional<Card> findByPlayerId(Long playerId);
}
