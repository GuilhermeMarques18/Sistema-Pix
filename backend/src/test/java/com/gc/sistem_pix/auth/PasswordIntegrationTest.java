package com.gc.sistem_pix.auth;

import com.gc.sistem_pix.auth.service.PasswordService;
import com.gc.sistem_pix.auth.service.TokenService;
import com.gc.sistem_pix.email.EmailService;
import com.gc.sistem_pix.user.entity.UserModel;
import com.gc.sistem_pix.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@RecordApplicationEvents
@Transactional
class PasswordIntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private UserRepository users;
    @Autowired private TokenService tokens;
    @Autowired private PasswordEncoder encoder;
    @Autowired private ApplicationEvents events;
    @MockitoBean private EmailService email;

    @Test
    void replacesPasswordsAndRevokesTokensAfterRecoveryAndChange() throws Exception {
        UserModel user = users.saveAndFlush(UserModel.builder()
                .name("Usuário teste de recuperação")
                .email(UUID.randomUUID() + "@example.test")
                .telefone("+12025550177")
                .password(encoder.encode("senha-inicial"))
                .build());
        String originalToken = tokens.generateToken(user);
        when(email.isConfigured()).thenReturn(true);

        mvc.perform(post("/api/auth/password/recover").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s"}
                                """.formatted(user.getEmail())))
                .andExpect(status().isAccepted());

        String code = events.stream(PasswordService.RecoveryMail.class).findFirst().orElseThrow().code();
        mvc.perform(post("/api/auth/password/recover").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s"}
                                """.formatted(user.getEmail())))
                .andExpect(status().isAccepted());
        assertEquals(1L, events.stream(PasswordService.RecoveryMail.class).count());

        String reset = """
                {"email":"%s","code":"%s","newPassword":"nova-senha"}
                """.formatted(user.getEmail(), code);
        mvc.perform(post("/api/auth/password/reset").contentType(MediaType.APPLICATION_JSON).content(reset))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/password/reset").contentType(MediaType.APPLICATION_JSON).content(reset))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/audit/logins").header("Authorization", "Bearer " + originalToken))
                .andExpect(status().isUnauthorized());

        String updatedToken = tokens.generateToken(users.findById(user.getId()).orElseThrow());
        mvc.perform(post("/api/auth/password/change").header("Authorization", "Bearer " + updatedToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentPassword":"nova-senha","newPassword":"outra-senha"}
                                """))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/audit/logins").header("Authorization", "Bearer " + updatedToken))
                .andExpect(status().isUnauthorized());
    }
}
