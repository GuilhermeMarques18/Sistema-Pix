package com.gc.sistem_pix.auth.service;

import com.gc.sistem_pix.activity.service.UserActivityEventService;
import com.gc.sistem_pix.auth.dto.PasswordRequests;
import com.gc.sistem_pix.email.EmailService;
import com.gc.sistem_pix.user.entity.UserModel;
import com.gc.sistem_pix.user.exception.ResourceNotFoundException;
import com.gc.sistem_pix.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordService {
    private static final Duration CODE_LIFETIME = Duration.ofMinutes(15);
    private static final Duration RESEND_DELAY = Duration.ofMinutes(1);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final EmailService email;
    private final ApplicationEventPublisher events;
    private final UserActivityEventService activity;

    @Transactional
    public void requestRecovery(PasswordRequests.Recovery request) {
        if (!email.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Recuperação por e-mail indisponível.");
        }

        users.findByEmailForUpdate(request.email()).ifPresent(user -> {
            Instant now = Instant.now();
            Instant previousExpiration = user.getPasswordResetExpiresAt();
            if (previousExpiration != null && now.isBefore(previousExpiration.minus(CODE_LIFETIME).plus(RESEND_DELAY))) {
                return;
            }

            byte[] secret = new byte[32];
            RANDOM.nextBytes(secret);
            String code = Base64.getUrlEncoder().withoutPadding().encodeToString(secret);
            user.setPasswordResetDigest(digest(code));
            user.setPasswordResetExpiresAt(now.plus(CODE_LIFETIME));
            events.publishEvent(new RecoveryMail(user.getEmail(), code));
        });
    }

    @TransactionalEventListener
    public void sendRecoveryCode(RecoveryMail message) {
        email.sendNotification(message.recipient(), "Código de recuperação de senha",
                "Use este código na tela de recuperação do SidBanc. Ele expira em 15 minutos.\n\n" + message.code());
    }

    @Transactional
    public void reset(PasswordRequests.Reset request) {
        validatePasswordBytes(request.newPassword());
        UserModel user = users.findByEmailForUpdate(request.email()).orElseThrow(this::invalidCode);
        String stored = user.getPasswordResetDigest();
        Instant expiry = user.getPasswordResetExpiresAt();
        if (stored == null || expiry == null || !Instant.now().isBefore(expiry)
                || !MessageDigest.isEqual(stored.getBytes(StandardCharsets.US_ASCII),
                digest(request.code()).getBytes(StandardCharsets.US_ASCII))) {
            throw invalidCode();
        }
        replacePassword(user, request.newPassword());
    }

    @Transactional
    public void change(UUID userId, int authenticatedVersion, PasswordRequests.Change request) {
        validatePasswordBytes(request.currentPassword());
        validatePasswordBytes(request.newPassword());
        UserModel user = users.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        if (user.getCredentialsVersion() != authenticatedVersion || !encoder.matches(request.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Senha atual incorreta.");
        }
        replacePassword(user, request.newPassword());
    }

    private void replacePassword(UserModel user, String password) {
        user.setPassword(encoder.encode(password));
        user.setCredentialsVersion(user.getCredentialsVersion() + 1);
        user.setPasswordResetDigest(null);
        user.setPasswordResetExpiresAt(null);
        activity.recordActivity(user, "USER_UPDATED", "Senha da conta atualizada.");
    }

    private IllegalArgumentException invalidCode() {
        return new IllegalArgumentException("Código inválido ou expirado.");
    }

    private void validatePasswordBytes(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("A senha deve ocupar no máximo 72 bytes.");
        }
    }

    private String digest(String code) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 indisponível", exception);
        }
    }

    public record RecoveryMail(String recipient, String code) {}
}
