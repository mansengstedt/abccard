package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardMode;
import com.ment.abccard.domain.CardOrder;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.GameService;
import com.ment.abccard.service.NotFoundException;
import com.ment.abccard.web.dto.AnswerRequest;
import com.ment.abccard.web.dto.AnswerResult;
import com.ment.abccard.web.dto.CardDto;
import com.ment.abccard.web.dto.HintOptionDto;
import com.ment.abccard.web.dto.RewardDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(GameController.class)
@Import(SecurityConfig.class)
class GameControllerTest {

    private static final CardDto SOL = new CardDto(1L, List.of(1, 2), "sv", "SOL", "☀️", "NATURE");

    @Autowired
    MockMvc mvc;

    @MockitoBean
    GameService service;

    @MockitoBean
    PlayerRepository playerRepository;

    @Test
    void nextCardWithGet() throws Exception {
        when(service.nextCard(eq("sv"), eq(1), eq(5L), eq(List.of("ANIMALS", "FRUIT")))).thenReturn(SOL);

        mvc.perform(get("/api/game/next")
                        .param("language", "sv").param("level", "1").param("excludeCardId", "5")
                        .param("categories", "ANIMALS").param("categories", "FRUIT"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.word").value("SOL"))
                .andExpect(jsonPath("$.category").value("NATURE"))
                .andExpect(jsonPath("$.levels[1]").value(2));
    }

    @Test
    void nextCardWithShownCounts() throws Exception {
        when(service.nextCard(eq("sv"), eq(2), eq(1L), eq(List.of("NATURE")), any(), any(), any())).thenReturn(SOL);

        mvc.perform(post("/api/game/next").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"language":"sv","level":2,"excludeCardId":1,"categories":["NATURE"],
                                 "shownCounts":{"1":3,"7":1}}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));

        verify(service).nextCard(eq("sv"), eq(2), eq(1L), eq(List.of("NATURE")),
                eq(Map.of(1L, 3, 7L, 1)), isNull(), isNull());
    }

    @Test
    void nextCardInSortedOrder() throws Exception {
        when(service.nextCard(eq("sv"), eq(1), eq(1L), isNull(), isNull(), eq(CardOrder.SORTED), isNull())).thenReturn(SOL);

        mvc.perform(post("/api/game/next").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"language\":\"sv\",\"level\":1,\"excludeCardId\":1,\"order\":\"SORTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.word").value("SOL"));
    }

    @Test
    void nextCardPassesPlayerId() throws Exception {
        when(service.nextCard(eq("sv"), eq(1), isNull(), isNull(), isNull(), isNull(), eq(4L))).thenReturn(SOL);

        mvc.perform(post("/api/game/next").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"language\":\"sv\",\"level\":1,\"playerId\":4}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.word").value("SOL"));
    }

    @Test
    void nextCardWithInvalidLanguageIsBadRequest() throws Exception {
        mvc.perform(get("/api/game/next").param("language", "de").param("level", "1"))
                .andExpect(status().isBadRequest());
        verify(service, never()).nextCard(anyString(), anyInt(), any(), any());
    }

    @Test
    void nextCardWithInvalidLevelIsBadRequest() throws Exception {
        mvc.perform(post("/api/game/next").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"language\":\"sv\",\"level\":9}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void noCardsIsNotFound() throws Exception {
        when(service.nextCard(eq("sv"), eq(5), isNull(), isNull(), isNull(), isNull(), isNull()))
                .thenThrow(new NotFoundException("Det finns inga kort för språk sv och nivå 5"));

        mvc.perform(post("/api/game/next").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"language\":\"sv\",\"level\":5}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Det finns inga kort för språk sv och nivå 5"));
    }

    @Test
    void cardCountsPerCategory() throws Exception {
        when(service.cardCounts("sv", 2)).thenReturn(Map.of("ANIMALS", 12L, "PAW_PATROL", 7L));

        mvc.perform(get("/api/game/counts").param("language", "sv").param("level", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ANIMALS").value(12))
                .andExpect(jsonPath("$.PAW_PATROL").value(7));
    }

    @Test
    void cardCountsWithInvalidLevelIsBadRequest() throws Exception {
        mvc.perform(get("/api/game/counts").param("language", "sv").param("level", "6"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void hintWithPicturesIsDefault() throws Exception {
        when(service.hint(1L, "sv", CardMode.TEXT)).thenReturn(List.of(
                new HintOptionDto(1L, "☀️", null), new HintOptionDto(2L, "🐱", null)));

        mvc.perform(get("/api/game/cards/1/hint").param("language", "sv"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].image").value("☀️"))
                .andExpect(jsonPath("$[0].word").doesNotExist());
    }

    @Test
    void hintWithWordsInSymbolMode() throws Exception {
        when(service.hint(1L, "sv", CardMode.SYMBOL)).thenReturn(List.of(
                new HintOptionDto(1L, null, "SOL"), new HintOptionDto(2L, null, "KATT")));

        mvc.perform(get("/api/game/cards/1/hint").param("language", "sv").param("mode", "SYMBOL"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1].word").value("KATT"));
    }

    @Test
    void answerWithPictureGivesReward() throws Exception {
        when(service.answer(any())).thenReturn(
                new AnswerResult(true, 0, 3, new RewardDto(4L, "🧸", "Nalle", Instant.EPOCH)));

        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"cardId\":1,\"language\":\"sv\",\"selectedCardId\":1}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correct").value(true))
                .andExpect(jsonPath("$.reward.name").value("Nalle"));
    }

    @Test
    void answerPassesTypedTextAndRepeatFlag() throws Exception {
        when(service.answer(any())).thenReturn(new AnswerResult(true, 2, 3, null));

        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"cardId\":3,\"language\":\"sv\",\"typedText\":\"MAMA\",\"repeat\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reward").doesNotExist());

        verify(service).answer(argThat((AnswerRequest r) ->
                "MAMA".equals(r.typedText()) && Boolean.TRUE.equals(r.repeat()) && r.cardId() == 3L));
    }

    @Test
    void answerPassesSpokenAlternatives() throws Exception {
        when(service.answer(any())).thenReturn(new AnswerResult(true, 1, 3, null));

        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"cardId\":1,\"language\":\"sv\",\"spokenAlternatives\":[\"sål\",\"sol\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correct").value(true));

        verify(service).answer(argThat((AnswerRequest r) -> r.spokenAlternatives().equals(List.of("sål", "sol"))));
    }

    @Test
    void tooManySpokenAlternativesIsBadRequest() throws Exception {
        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cardId\":1,\"language\":\"sv\",\"spokenAlternatives\":"
                                + "[\"a\",\"b\",\"c\",\"d\",\"e\",\"f\",\"g\",\"h\",\"i\",\"j\",\"k\"]}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).answer(any());
    }

    @Test
    void answerWithoutCardIdIsBadRequest() throws Exception {
        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"language\":\"sv\",\"selectedCardId\":1}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).answer(any());
    }

    @Test
    void answerWithoutCsrfIsForbidden() throws Exception {
        mvc.perform(post("/api/game/answer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"cardId\":1,\"language\":\"sv\",\"selectedCardId\":1}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void answerWithNeitherChoiceNorTextIsBadRequest() throws Exception {
        when(service.answer(any())).thenThrow(new IllegalArgumentException("selectedCardId, typedText eller spokenAlternatives måste anges"));

        mvc.perform(post("/api/game/answer").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":1,\"cardId\":1,\"language\":\"sv\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("selectedCardId, typedText eller spokenAlternatives måste anges"));
    }
}
