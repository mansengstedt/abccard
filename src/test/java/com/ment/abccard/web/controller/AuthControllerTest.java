package com.ment.abccard.web.controller;

import com.ment.abccard.repository.PlayerRepository;
import com.ment.abccard.security.AuthService;
import com.ment.abccard.security.SecurityConfig;
import com.ment.abccard.service.UnauthorizedException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    AuthService service;

    @MockitoBean
    PlayerRepository playerRepository;

    /**
     * Kräver en färsk kontext: {@code csrf()} i de andra testerna byter ut CsrfFilterns
     * CookieCsrfTokenRepository mot en TestCsrfTokenRepository (sessionsbaserad) i den cachade
     * kontexten, och då skrivs ingen XSRF-TOKEN-cookie.
     */
    @Test
    @DirtiesContext(methodMode = DirtiesContext.MethodMode.BEFORE_METHOD)
    void meWithoutLoginIsNoContentAndSetsCsrfCookie() throws Exception {
        when(service.currentAdmin()).thenReturn(Optional.empty());

        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().exists("XSRF-TOKEN"))
                .andExpect(cookie().httpOnly("XSRF-TOKEN", false));
    }

    @Test
    void meWhenLoggedInReturnsAdmin() throws Exception {
        when(service.currentAdmin()).thenReturn(Optional.of(TestData.admin(9)));

        mvc.perform(get("/api/auth/me").with(user("9").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(9))
                .andExpect(jsonPath("$.admin").value(true));
    }

    @Test
    void login() throws Exception {
        when(service.login(eq(9L), eq("hemligt"), any(), any())).thenReturn(TestData.admin(9));

        mvc.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":9,\"password\":\"hemligt\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Admin"));
    }

    @Test
    void loginWithWrongPasswordIsUnauthorized() throws Exception {
        when(service.login(eq(9L), eq("fel"), any(), any())).thenThrow(new UnauthorizedException("Fel lösenord"));

        mvc.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":9,\"password\":\"fel\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Fel lösenord"));
    }

    @Test
    void loginWithoutPasswordIsBadRequest() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":9,\"password\":\"\"}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).login(any(), any(), any(), any());
    }

    @Test
    void loginWithoutCsrfIsForbidden() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"playerId\":9,\"password\":\"hemligt\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void changePassword() throws Exception {
        mvc.perform(put("/api/auth/password").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"gammalt\",\"newPassword\":\"nyttlosen\"}"))
                .andExpect(status().isNoContent());
        verify(service).changePassword("gammalt", "nyttlosen");
    }

    @Test
    void tooShortNewPasswordIsBadRequest() throws Exception {
        mvc.perform(put("/api/auth/password").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"gammalt\",\"newPassword\":\"kort\"}"))
                .andExpect(status().isBadRequest());
        verify(service, never()).changePassword(any(), any());
    }

    @Test
    void changePasswordWithWrongCurrentIsUnauthorized() throws Exception {
        doThrow(new UnauthorizedException("Fel lösenord")).when(service).changePassword("fel", "nyttlosen");

        mvc.perform(put("/api/auth/password").with(csrf()).with(user("9").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"fel\",\"newPassword\":\"nyttlosen\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logout() throws Exception {
        mvc.perform(post("/api/auth/logout").with(csrf()).with(user("9").roles("ADMIN")))
                .andExpect(status().isNoContent());
    }
}
