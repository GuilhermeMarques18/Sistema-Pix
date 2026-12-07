package com.gc.sistem_pix.activity;

import com.gc.sistem_pix.activity.service.UserActivityEventService;
import com.gc.sistem_pix.user.entity.UserModel;
import com.gc.sistem_pix.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UserActivityHistoryIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private UserActivityEventService activityEvents;

    @Test
    void listsOnlyTheAuthenticatedUsersLoginsAndActivities() throws Exception {
        UserModel currentUser = createUser("+12025550101");
        UserModel otherUser = createUser("+12025550102");
        activityEvents.recordLogin(currentUser, true);
        activityEvents.recordLogin(otherUser, false);
        activityEvents.recordActivity(currentUser, "PIX_SENT", "Transferência Pix realizada.");
        activityEvents.recordActivity(otherUser, "PIX_KEY_CREATED", "Chave Pix cadastrada.");

        mvc.perform(get("/api/audit/logins").with(user(currentUser)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].eventType").value("LOGIN_SUCCESS"));

        mvc.perform(get("/api/audit/activities").with(user(currentUser)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].eventType").value("PIX_SENT"));

        mvc.perform(get("/api/audit/activities").with(user(currentUser))
                        .param("eventType", "pix_sent")
                        .param("from", LocalDate.now(ZoneOffset.UTC).minusDays(1).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mvc.perform(get("/api/audit/activities").with(user(currentUser))
                        .param("until", LocalDate.now(ZoneOffset.UTC).minusDays(2).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    private UserModel createUser(String phone) {
        return users.saveAndFlush(UserModel.builder()
                .name("Usuário de teste")
                .email(UUID.randomUUID() + "@example.test")
                .password("test-password")
                .telefone(phone)
                .build());
    }
}
