package com.gc.sistem_pix.auth.dto;

import com.gc.sistem_pix.user.dto.UserInputNormalizer;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class PasswordRequests {
    private PasswordRequests() {}

    public record Recovery(@NotBlank @Email @Size(max = 255) String email) {
        public Recovery {
            email = UserInputNormalizer.email(email);
        }
    }

    public record Reset(
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String code,
            @NotBlank @Size(min = 6, max = 72) String newPassword) {
        public Reset {
            email = UserInputNormalizer.email(email);
            code = code == null ? null : code.trim();
        }
    }

    public record Change(
            @NotBlank @Size(max = 72) String currentPassword,
            @NotBlank @Size(min = 6, max = 72) String newPassword) {}
}
