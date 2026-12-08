package com.ment.abccard.repository;

import com.ment.abccard.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findAllByOrderBySortOrderAsc();

    Optional<Category> findByCode(String code);

    List<Category> findByCodeIn(Collection<String> codes);
}
