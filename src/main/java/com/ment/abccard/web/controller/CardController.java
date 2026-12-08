package com.ment.abccard.web.controller;

import com.ment.abccard.domain.CardPhoto;
import com.ment.abccard.service.CardService;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.CardImportRequest;
import com.ment.abccard.web.dto.CardUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

/** Ladda in, ändra och lista kort. Ändringar kräver administratör (se SecurityConfig). */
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

    @PutMapping("/{id}")
    public CardAdminDto update(@PathVariable Long id, @Valid @RequestBody CardUpdateRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    /** Fotots URL innehåller ?v=<tidsstämpel>, så det kan cachas länge. */
    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@PathVariable Long id) {
        CardPhoto photo = service.photo(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)))
                .body(photo.getPhoto());
    }

    @PutMapping(path = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CardAdminDto setPhoto(@PathVariable Long id, @RequestPart MultipartFile photo) throws IOException {
        return service.setPhoto(id, photo.getBytes(), photo.getContentType());
    }

    @DeleteMapping("/{id}/photo")
    public CardAdminDto deletePhoto(@PathVariable Long id) {
        return service.deletePhoto(id);
    }
}
