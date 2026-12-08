package com.ment.abccard.web.controller;

import com.ment.abccard.domain.Player;
import com.ment.abccard.service.NotFoundException;
import com.ment.abccard.service.PlayerService;
import com.ment.abccard.web.dto.PlayerDto;
import com.ment.abccard.web.dto.PlayerSettingsRequest;
import com.ment.abccard.web.dto.RewardDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService service;

    public PlayerController(PlayerService service) {
        this.service = service;
    }

    @GetMapping
    public List<PlayerDto> list() {
        return service.list();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PlayerDto create(@RequestParam @NotBlank @Size(max = 50) String name,
                            @RequestParam(required = false) @Size(max = 32) String avatar,
                            @RequestPart(required = false) MultipartFile photo) throws IOException {
        return service.create(name, avatar, bytes(photo), contentType(photo));
    }

    @PutMapping("/{id}")
    public PlayerDto update(@PathVariable Long id, @Valid @RequestBody PlayerSettingsRequest request) {
        return service.update(id, request);
    }

    @PutMapping(path = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PlayerDto updatePhoto(@PathVariable Long id, @RequestPart MultipartFile photo) throws IOException {
        return service.updatePhoto(id, bytes(photo), contentType(photo));
    }

    @DeleteMapping("/{id}/photo")
    public PlayerDto deletePhoto(@PathVariable Long id) {
        return service.deletePhoto(id);
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@PathVariable Long id) {
        Player p = service.getWithPhoto(id);
        if (!p.hasPhoto()) {
            throw new NotFoundException("Användare " + id + " har inget foto");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(p.getPhotoContentType()))
                .cacheControl(CacheControl.noCache())
                .body(p.getPhoto());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/{id}/rewards")
    public List<RewardDto> rewards(@PathVariable Long id, @RequestParam(defaultValue = "sv") String language) {
        return service.rewards(id, language);
    }

    /** Tar bort alla presenter och nollställer räknaren mot nästa present. */
    @DeleteMapping("/{id}/rewards")
    public PlayerDto resetRewards(@PathVariable Long id) {
        return service.resetRewards(id);
    }

    private static byte[] bytes(MultipartFile f) throws IOException {
        return f == null || f.isEmpty() ? null : f.getBytes();
    }

    private static String contentType(MultipartFile f) {
        return f == null ? null : f.getContentType();
    }
}
