package com.ment.abccard.web.controller;

import com.ment.abccard.service.CategoryService;
import com.ment.abccard.web.dto.CategoryDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Kategorier", description = "Kortens kategorier (t.ex. Djur, Frukt, Bokstäver) med symbol.")
@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    @Operation(summary = "Lista kategorier",
            description = "Alla kategorier i sorteringsordning, med kod, namn på valt språk och symbol (emoji).")
    @GetMapping
    public List<CategoryDto> list(
            @Parameter(description = "Språk för kategorinamnen", schema = @Schema(allowableValues = {"sv", "en"}))
            @RequestParam(defaultValue = "sv") String language) {
        return service.list(language);
    }
}
