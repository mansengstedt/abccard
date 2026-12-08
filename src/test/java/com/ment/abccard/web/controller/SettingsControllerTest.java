package com.ment.abccard.web.controller;

import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.SettingsService;
import com.ment.abccard.web.dto.GameSettingsDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SettingsController.class)
@Import(SecurityConfig.class)
class SettingsControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    SettingsService service;

    @MockitoBean
    PlayerRepository playerRepository;

    @Test
    void currentSettings() throws Exception {
        when(service.current()).thenReturn(new GameSettingsDto(3, 1, 3, 5));

        mvc.perform(get("/api/settings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hintImageCount").value(3))
                .andExpect(jsonPath("$.speechMaxDistance").value(1))
                .andExpect(jsonPath("$.defaultRewardEvery").value(3))
                .andExpect(jsonPath("$.maxPlayers").value(5));
    }
}
