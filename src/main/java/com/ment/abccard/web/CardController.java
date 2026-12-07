package com.ment.abccard.web;

import com.ment.abccard.service.CardService;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.CardImportRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Ladda in och lista kort. */
@RestController
@RequestMapping("/api/cards")
public class CardController {

    private final CardService service;

    public CardController(CardService service) {
        this.service = service;
    }

    @GetMapping
    public List<CardAdminDto> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<CardAdminDto> importCards(@RequestBody List<@Valid CardImportRequest> cards) {
        return service.importCards(cards);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
