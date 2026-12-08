package com.ment.abccard.service;

import com.ment.abccard.domain.Category;
import com.ment.abccard.repository.CategoryRepository;
import com.ment.abccard.web.dto.CategoryDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categories;

    public CategoryService(CategoryRepository categories) {
        this.categories = categories;
    }

    public List<CategoryDto> list(String language) {
        return categories.findAllByOrderBySortOrderAsc().stream().map(c -> CategoryDto.from(c, language)).toList();
    }

    /** Kategori för en kod; null/tom kod ger Övrigt. */
    public Category get(String code) {
        String c = code == null || code.isBlank() ? Category.OTHER : normalize(code);
        return categories.findByCode(c).orElseThrow(() -> new IllegalArgumentException("Okänd kategori: " + code));
    }

    /** Översätter koder till kategorier; okänd kod ger 400. */
    public Set<Category> resolve(Collection<String> codes) {
        Set<String> wanted = codes.stream().map(CategoryService::normalize).collect(Collectors.toSet());
        List<Category> found = categories.findByCodeIn(wanted);
        if (found.size() != wanted.size()) {
            Set<String> unknown = new HashSet<>(wanted);
            found.forEach(c -> unknown.remove(c.getCode()));
            throw new IllegalArgumentException("Okända kategorier: " + unknown);
        }
        return new HashSet<>(found);
    }

    public long count() {
        return categories.count();
    }

    static String normalize(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }
}
