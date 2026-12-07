package com.ment.abccard.service;

import com.ment.abccard.domain.Card;
import com.ment.abccard.repository.CardRepository;
import com.ment.abccard.web.dto.CardAdminDto;
import com.ment.abccard.web.dto.CardImportRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/** Administration av kort: lista och ladda in nya kort med text och bild på flera språk. */
@Service
@Transactional
public class CardService {

    private final CardRepository cards;

    public CardService(CardRepository cards) {
        this.cards = cards;
    }

    @Transactional(readOnly = true)
    public List<CardAdminDto> list() {
        return cards.findAllWithTexts().stream().map(CardAdminDto::from).toList();
    }

    public List<CardAdminDto> importCards(List<CardImportRequest> requests) {
        return requests.stream().map(this::create).toList();
    }

    public void delete(Long id) {
        Card card = cards.findById(id).orElseThrow(() -> new NotFoundException("Kort " + id + " finns inte"));
        cards.delete(card);
    }

    private CardAdminDto create(CardImportRequest req) {
        Card card = new Card();
        card.setLevel(req.level());
        card.setImage(req.image().trim());
        req.words().forEach((language, word) ->
                card.putText(language.trim().toLowerCase(Locale.ROOT), word.trim().toUpperCase(Locale.ROOT)));
        return CardAdminDto.from(cards.save(card));
    }
}
