package com.ment.abccard.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** Administratören väljs med sitt foto (playerId) och anger lösenord. */
public record LoginRequest(@NotNull Long playerId, @NotBlank String password) {
}
