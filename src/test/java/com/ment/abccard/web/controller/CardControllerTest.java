package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardPhoto;
import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.CardService;
import com.ment.abccard.service.NotFoundException;
import com.ment.abccard.web.dto.CardImportRequest;
import com.ment.abccard.web.dto.CardUpdateRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CardController.class)
@Import(SecurityConfig.class)
class CardControllerTest {

    private static final String SOL_JSON = """
            [{"levels":[1,2],"category":"NATURE","image":"☀️","words":{"sv":"SOL","en":"SUN"}}]""";

    @Autowired
    MockMvc mvc;

    @MockitoBean
    CardService service;

    @MockitoBean
    PlayerRepository playerRepository;

    @Test
    void listIsPublic() throws Exception {
        when(service.list()).thenReturn(List.of(TestData.card(1, "SOL", "SUN")));

        mvc.perform(get("/api/cards"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].words.sv").value("SOL"))
                .andExpect(jsonPath("$[0].levels.length()").value(2));
    }

    @Test
    void importRequiresAdmin() throws Exception {
        mvc.perform(post("/api/cards").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(SOL_JSON))
                .andExpect(status().isUnauthorized());
        verify(service, never()).importCards(any());
    }

    @Test
    void adminCanImportCards() throws Exception {
        when(service.importCards(any())).thenReturn(List.of(TestData.card(77, "SOL", "SUN")));

        mvc.perform(post("/api/cards").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON).content(SOL_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].id").value(77));

        verify(service).importCards(argThat((List<CardImportRequest> list) ->
                list.size() == 1 && list.getFirst().levels().equals(List.of(1, 2))
                        && "SUN".equals(list.getFirst().words().get("en"))));
    }

    @Test
    void importWithoutImageIsBadRequest() throws Exception {
        mvc.perform(post("/api/cards").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("[{\"levels\":[1],\"image\":\"\",\"words\":{\"sv\":\"SOL\"}}]"))
                .andExpect(status().isBadRequest());
        verify(service, never()).importCards(any());
    }

    @Test
    void updateRequiresAdmin() throws Exception {
        mvc.perform(put("/api/cards/1").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"levels\":[3]}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCanUpdateCard() throws Exception {
        when(service.update(eq(1L), any())).thenReturn(TestData.card(1, "SOLEN", "SUN"));

        mvc.perform(put("/api/cards/1").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"levels\":[1,2,3],\"category\":\"NATURE\",\"words\":{\"sv\":\"SOLEN\"}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.words.sv").value("SOLEN"));

        verify(service).update(eq(1L), argThat((CardUpdateRequest r) ->
                r.levels().equals(List.of(1, 2, 3)) && "NATURE".equals(r.category())));
    }

    @Test
    void updateWithLevelOutOfRangeIsBadRequest() throws Exception {
        mvc.perform(put("/api/cards/1").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"levels\":[6]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminCanDeleteCard() throws Exception {
        mvc.perform(delete("/api/cards/1").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isNoContent());
        verify(service).delete(1L);
    }

    @Test
    void deleteUnknownCardIsNotFound() throws Exception {
        doThrow(new NotFoundException("Kort 99 finns inte")).when(service).delete(99L);

        mvc.perform(delete("/api/cards/99").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isNotFound());
    }

    @Test
    void photoIsPublicAndCached() throws Exception {
        when(service.photo(1L)).thenReturn(new CardPhoto(1L, new byte[]{4, 5}, "image/jpeg"));

        mvc.perform(get("/api/cards/1/photo").param("v", "123"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/jpeg"))
                .andExpect(content().bytes(new byte[]{4, 5}))
                .andExpect(header().string("Cache-Control", org.hamcrest.Matchers.containsString("max-age")));
    }

    @Test
    void adminCanSetPhoto() throws Exception {
        var photo = new MockMultipartFile("photo", "mamma.jpg", "image/jpeg", new byte[]{1, 2});
        when(service.setPhoto(eq(1L), any(), eq("image/jpeg"))).thenReturn(TestData.card(1, "MAMMA", "MUM"));

        mvc.perform(multipart(HttpMethod.PUT, "/api/cards/1/photo").file(photo).with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void setPhotoRequiresAdmin() throws Exception {
        var photo = new MockMultipartFile("photo", "mamma.jpg", "image/jpeg", new byte[]{1, 2});

        mvc.perform(multipart(HttpMethod.PUT, "/api/cards/1/photo").file(photo).with(csrf()))
                .andExpect(status().isUnauthorized());
        verify(service, never()).setPhoto(any(), any(), any());
    }

    @Test
    void adminCanDeletePhoto() throws Exception {
        when(service.deletePhoto(1L)).thenReturn(TestData.card(1, "MAMMA", "MUM"));

        mvc.perform(delete("/api/cards/1/photo").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasPhoto").value(false));
    }
}
