package com.ment.abccard.web.controller;

import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.RewardWorld;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.ConflictException;
import com.ment.abccard.service.NotFoundException;
import com.ment.abccard.service.PlayerService;
import com.ment.abccard.web.dto.PlayerSettingsRequest;
import com.ment.abccard.web.dto.RewardDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.doThrow;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PlayerController.class)
@Import(SecurityConfig.class)
class PlayerControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    PlayerService service;

    /** Behövs av SecurityConfig (UserDetailsService). */
    @MockitoBean
    PlayerRepository playerRepository;

    @Test
    void listPlayers() throws Exception {
        when(service.list()).thenReturn(List.of(TestData.player(1, "Ella"), TestData.admin(9)));

        mvc.perform(get("/api/players"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Ella"))
                .andExpect(jsonPath("$[0].cardMode").value("TEXT"))
                .andExpect(jsonPath("$[1].admin").value(true));
    }

    @Test
    void createPlayerWithPhoto() throws Exception {
        var photo = new MockMultipartFile("photo", "ella.jpg", "image/jpeg", new byte[]{1, 2, 3});
        when(service.create(eq("Ella"), eq("🦊"), any(), eq("image/jpeg"))).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(multipart("/api/players").file(photo).param("name", "Ella").param("avatar", "🦊").with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void createPlayerWithoutCsrfIsForbidden() throws Exception {
        mvc.perform(multipart("/api/players").param("name", "Ella"))
                .andExpect(status().isForbidden());
        verify(service, never()).create(any(), any(), any(), any());
    }

    @Test
    void createPlayerWithoutNameIsBadRequest() throws Exception {
        mvc.perform(multipart("/api/players").param("name", " ").with(csrf()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void tooManyPlayersGivesConflict() throws Exception {
        when(service.create(eq("Sixten"), isNull(), isNull(), isNull()))
                .thenThrow(new ConflictException("Max antal användare (5) är redan skapade"));

        mvc.perform(multipart("/api/players").param("name", "Sixten").with(csrf()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Max antal användare (5) är redan skapade"));
    }

    @Test
    void updateSettings() throws Exception {
        when(service.update(eq(1L), any())).thenReturn(TestData.player(1, "Elsa"));

        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Elsa","level":3,"categories":["ANIMALS"],"cardMode":"SYMBOL"}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Elsa"));

        verify(service).update(eq(1L), argThat((PlayerSettingsRequest r) ->
                r.level() == 3 && r.categories().equals(List.of("ANIMALS")) && r.cardMode().name().equals("SYMBOL")));
    }

    @Test
    void updateWithTooLongPlaySecondsIsBadRequest() throws Exception {
        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playFrontSeconds\":31}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).update(any(), any());
    }

    @Test
    void updateShowCardCategory() throws Exception {
        when(service.update(eq(1L), any())).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"showCardCategory\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.showCardCategory").value(true));

        verify(service).update(eq(1L), argThat((PlayerSettingsRequest r) -> Boolean.FALSE.equals(r.showCardCategory())));
    }

    @Test
    void updateRewardWorld() throws Exception {
        when(service.update(eq(1L), any())).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rewardWorld\":\"SPACE\"}"))
                .andExpect(status().isOk());

        verify(service).update(eq(1L), argThat((PlayerSettingsRequest r) -> r.rewardWorld() == RewardWorld.SPACE));
    }

    @Test
    void updateWithUnknownRewardWorldIsBadRequest() throws Exception {
        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rewardWorld\":\"MARS\"}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).update(any(), any());
    }

    @Test
    void updateWithInvalidLevelIsBadRequest() throws Exception {
        mvc.perform(put("/api/players/1").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"level\":7}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).update(any(), any());
    }

    @Test
    void updateUnknownPlayerIsNotFound() throws Exception {
        when(service.update(eq(42L), any())).thenThrow(new NotFoundException("Användare 42 finns inte"));

        mvc.perform(put("/api/players/42").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"level\":2}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Användare 42 finns inte"));
    }

    @Test
    void deletePlayerRequiresAdmin() throws Exception {
        mvc.perform(delete("/api/players/1").with(csrf()))
                .andExpect(status().isUnauthorized());
        verify(service, never()).delete(any());
    }

    @Test
    void adminCanDeletePlayer() throws Exception {
        mvc.perform(delete("/api/players/1").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isNoContent());
        verify(service).delete(1L);
    }

    @Test
    void adminCannotDeleteHimself() throws Exception {
        doThrow(new ConflictException("Du kan inte ta bort dig själv")).when(service).delete(9L);

        mvc.perform(delete("/api/players/9").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isConflict());
    }

    @Test
    void getPhoto() throws Exception {
        Player p = new Player();
        p.setPhoto(new byte[]{7, 8, 9});
        p.setPhotoContentType("image/jpeg");
        when(service.getWithPhoto(1L)).thenReturn(p);

        mvc.perform(get("/api/players/1/photo"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/jpeg"))
                .andExpect(content().bytes(new byte[]{7, 8, 9}));
    }

    @Test
    void getPhotoWhenNoneIsNotFound() throws Exception {
        when(service.getWithPhoto(1L)).thenReturn(new Player());

        mvc.perform(get("/api/players/1/photo"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updatePhoto() throws Exception {
        var photo = new MockMultipartFile("photo", "ny.png", "image/png", new byte[]{1});
        when(service.updatePhoto(eq(1L), any(), eq("image/png"))).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(multipart(HttpMethod.PUT, "/api/players/1/photo").file(photo).with(csrf()))
                .andExpect(status().isOk());
    }

    @Test
    void deletePhoto() throws Exception {
        when(service.deletePhoto(1L)).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(delete("/api/players/1/photo").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasPhoto").value(false));
    }

    @Test
    void listRewards() throws Exception {
        when(service.rewards(1L, "en")).thenReturn(List.of(new RewardDto(5L, "🍦", "Ice cream", Instant.EPOCH)));

        mvc.perform(get("/api/players/1/rewards").param("language", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Ice cream"));
    }

    @Test
    void resetRewards() throws Exception {
        when(service.resetRewards(1L)).thenReturn(TestData.player(1, "Ella"));

        mvc.perform(delete("/api/players/1/rewards").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correctSinceReward").value(0));
        verify(service).resetRewards(1L);
    }
}
