package com.ment.abccard.web.controller;

import com.ment.abccard.service.SettingsService;
import com.ment.abccard.web.dto.GameSettingsDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @GetMapping
    public GameSettingsDto get() {
        return service.current();
    }
}
