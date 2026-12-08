package com.ment.abccard.web.dto;

import com.ment.abccard.domain.Category;

public record CategoryDto(String code, String name, String icon) {

    public static CategoryDto from(Category c, String language) {
        return new CategoryDto(c.getCode(), c.name(language), c.getIcon());
    }
}
