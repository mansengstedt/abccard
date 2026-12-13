package com.ment.abccard.service;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardPhoto;
import com.ment.abccard.repository.CardPhotoRepository;
import com.ment.abccard.repository.CardRepository;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.CardImportRequest;
import com.ment.abccard.web.dto.CardUpdateRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/** Administration av kort: lista, ladda in, ändra, ta bort och koppla foto. */
@Slf4j
@Service
@Transactional
public class CardService {

    private final CardRepository cards;
    private final CardPhotoRepository photos;
    private final CategoryService categories;

    public CardService(CardRepository cards, CardPhotoRepository photos, CategoryService categories) {
        this.cards = cards;
        this.photos = photos;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<CardAdminDto> list() {
        return cards.findAllWithTexts().stream().map(CardAdminDto::from).toList();
    }

    public List<CardAdminDto> importCards(List<CardImportRequest> requests) {
        return requests.stream().map(this::create).toList();
    }

    public CardAdminDto update(Long id, CardUpdateRequest req) {
        Card card = getEditable(id);
        if (req.levels() != null) card.replaceLevels(req.levels());
        if (req.category() != null) card.setCategory(nonPlayerCategory(req.category()));
        if (req.image() != null) card.setImage(req.image().trim());
        if (req.words() != null) {
            req.words().forEach((language, word) -> {
                String lang = normalizeLanguage(language);
                if (word == null || word.isBlank()) {
                    card.getTexts().removeIf(t -> t.getLanguage().equals(lang));
                } else {
                    card.putText(lang, normalizeWord(word));
                }
            });
        }
        return CardAdminDto.from(cards.saveAndFlush(card));
    }

    public void delete(Long id) {
        Card card = getEditable(id);
        String description = describe(card);
        cards.delete(card);
        log.info("Kort borttaget: id={}, {}", id, description);
    }

    /** Koppla ett foto till kortet. Fotot visas i stället för emojin, både på baksidan och som ledtråd. */
    public CardAdminDto setPhoto(Long id, byte[] photo, String contentType) {
        if (photo == null || photo.length == 0) {
            throw new IllegalArgumentException("Fotot saknas");
        }
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Fotot måste vara en bild");
        }
        Card card = getEditable(id);
        photos.save(new CardPhoto(card.getId(), photo, contentType));
        card.setPhotoUpdatedAt(Instant.now());
        return CardAdminDto.from(card);
    }

    public CardAdminDto deletePhoto(Long id) {
        Card card = getEditable(id);
        photos.deleteById(card.getId());
        card.setPhotoUpdatedAt(null);
        return CardAdminDto.from(card);
    }

    @Transactional(readOnly = true)
    public CardPhoto photo(Long id) {
        return photos.findById(id).orElseThrow(() -> new NotFoundException("Kort " + id + " har inget foto"));
    }

    private CardAdminDto create(CardImportRequest req) {
        Card card = new Card();
        card.replaceLevels(req.effectiveLevels());
        card.setCategory(nonPlayerCategory(req.category()));
        card.setImage(req.image().trim());
        for (Map.Entry<String, String> e : req.words().entrySet()) {
            if (e.getValue() != null && !e.getValue().isBlank()) {
                card.putText(normalizeLanguage(e.getKey()), normalizeWord(e.getValue()));
            }
        }
        if (card.getTexts().isEmpty()) {
            throw new IllegalArgumentException("Kortet måste ha minst ett ord");
        }
        Card saved = cards.save(card);
        log.info("Kort skapat: id={}, {}", saved.getId(), describe(saved));
        return CardAdminDto.from(saved);
    }

    /** Kortets innehåll för loggen, t.ex. {@code kategori=NATURE, symbol=☀️, nivåer=[1, 2], ord={sv=SOL, en=SUN}}. */
    private static String describe(Card card) {
        Map<String, String> words = new TreeMap<>(Comparator.reverseOrder());
        card.getTexts().forEach(t -> words.put(t.getLanguage(), t.getWord()));
        return "kategori=" + (card.getCategory() == null ? null : card.getCategory().getCode())
                + ", symbol=" + card.getImage()
                + ", nivåer=" + card.getLevels()
                + ", ord=" + words;
    }

    /** Spelarkort ändras via spelaren (namn, figur, foto), inte i kortadministrationen. */
    private Card getEditable(Long id) {
        Card card = get(id);
        if (card.isPlayerCard()) {
            throw new ConflictException("Kortet hör till en spelare. Ändra spelarens namn eller bild i stället.");
        }
        return card;
    }

    /** Kategorin Speldeltagare fylls automatiskt med spelarkort och tar inte emot vanliga kort. */
    private com.ment.abccard.domain.Category nonPlayerCategory(String code) {
        com.ment.abccard.domain.Category category = categories.get(code);
        if (com.ment.abccard.domain.Category.PLAYERS.equals(category.getCode())) {
            throw new IllegalArgumentException("Kategorin Speldeltagare fylls automatiskt med spelarna");
        }
        return category;
    }

    private Card get(Long id) {
        return cards.findById(id).orElseThrow(() -> new NotFoundException("Kort " + id + " finns inte"));
    }

    private static String normalizeLanguage(String language) {
        return language.trim().toLowerCase(Locale.ROOT);
    }

    private static String normalizeWord(String word) {
        return word.trim().toUpperCase(Locale.ROOT);
    }
}
