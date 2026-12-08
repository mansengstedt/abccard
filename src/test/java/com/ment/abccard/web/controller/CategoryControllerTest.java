package com.ment.abccard.web.controller;

import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.CategoryService;
import com.ment.abccard.web.dto.CategoryDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CategoryController.class)
@Import(SecurityConfig.class)
class CategoryControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    CategoryService service;

    @MockitoBean
    PlayerRepository playerRepository;

    @Test
    void listInSwedishByDefault() throws Exception {
        when(service.list("sv")).thenReturn(List.of(new CategoryDto("ANIMALS", "Djur", "🐾")));

        mvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("ANIMALS"))
                .andExpect(jsonPath("$[0].name").value("Djur"))
                .andExpect(jsonPath("$[0].icon").value("🐾"));
    }

    @Test
    void listInEnglish() throws Exception {
        when(service.list("en")).thenReturn(List.of(new CategoryDto("ANIMALS", "Animals", "🐾")));

        mvc.perform(get("/api/categories").param("language", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Animals"));
    }
}
