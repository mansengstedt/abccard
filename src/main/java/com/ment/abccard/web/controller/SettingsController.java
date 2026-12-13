package com.ment.abccard.web.controller;

import com.ment.abccard.service.SettingsService;
import com.ment.abccard.web.dto.GameSettingsDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Inställningar", description = "Spelets gemensamma inställningar från tabellen game_setting.")
@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @Operation(summary = "Hämta spelets inställningar",
            description = "Antal bilder/ord i en ledtråd, tillåten avvikelse vid talade och skrivna svar, "
                    + "förvalt antal rätt per present för nya spelare och max antal spelare. Ändras direkt i "
                    + "databasen (game_setting).")
    @GetMapping
    public GameSettingsDto get() {
        return service.current();
    }
}
