package com.ment.abccard.repository;

import com.ment.abccard.domain.CardText;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CardTextRepository extends JpaRepository<CardText, Long> {

    @Query("select t from CardText t join fetch t.card c where t.language = :language and :level member of c.levels")
    List<CardText> findByLanguageAndLevel(@Param("language") String language, @Param("level") int level);

    @Query("select t from CardText t join fetch t.card c where t.language = :language and :level member of c.levels "
            + "and c.category.code in :categories")
    List<CardText> findByLanguageAndLevelAndCategories(@Param("language") String language, @Param("level") int level,
                                                       @Param("categories") Collection<String> categories);

    @Query("select t from CardText t join fetch t.card c join fetch c.category where t.language = :language")
    List<CardText> findByLanguage(@Param("language") String language);

    @Query("select t from CardText t join fetch t.card c join fetch c.category where c.id = :cardId and t.language = :language")
    Optional<CardText> findByCardIdAndLanguage(@Param("cardId") Long cardId, @Param("language") String language);
}
