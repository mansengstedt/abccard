package com.ment.abccard.service;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.Category;
import com.ment.abccard.domain.Player;
import com.ment.abccard.repository.CardRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

/**
 * Håller spelarkorten (kategorin Speldeltagare) i synk med spelarna: ett kort per barn med barnets namn
 * (versaler, samma ord på svenska och engelska), barnets foto eller figur, och alla nivåer 1-5 så att det egna
 * namnet kan komma upp oavsett nivå. Administratörer får inget kort.
 * <p>
 * Tas spelaren bort försvinner kortet i databasen ({@code on delete cascade} på {@code card.player_id}).
 */
@Service
@Transactional
public class PlayerCardService {

    private static final List<Integer> ALL_LEVELS = List.of(1, 2, 3, 4, 5);
    private static final String DEFAULT_IMAGE = "🙂";

    private final CardRepository cards;
    private final CategoryService categories;

    public PlayerCardService(CardRepository cards, CategoryService categories) {
        this.cards = cards;
        this.categories = categories;
    }

    /**
     * Skapar eller uppdaterar spelarens kort. Anropas när en spelare skapas eller byter namn, figur eller foto.
     *
     * @param photoChanged spelarens foto har lagts till, bytts eller tagits bort (bryter webbläsarens cache)
     */
    public void sync(Player player, boolean photoChanged) {
        if (player.getId() == null || player.isAdmin()) {
            return;
        }
        Card card = cards.findByPlayerId(player.getId()).orElseGet(() -> newCard(player));
        String word = player.getName().trim().toUpperCase(Locale.ROOT);
        card.putText("sv", word);
        card.putText("en", word);
        String avatar = player.getAvatar();
        card.setImage(avatar == null || avatar.isBlank() ? DEFAULT_IMAGE : avatar);
        if (photoChanged || player.hasPhoto() != card.hasPhoto()) {
            card.setPhotoUpdatedAt(player.hasPhoto() ? Instant.now() : null);
        }
        cards.save(card);
    }

    private Card newCard(Player player) {
        Card card = new Card();
        card.setPlayerId(player.getId());
        card.setCategory(categories.get(Category.PLAYERS));
        card.replaceLevels(ALL_LEVELS);
        return card;
    }
}
