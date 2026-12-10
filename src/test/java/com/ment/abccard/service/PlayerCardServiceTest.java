package com.ment.abccard.service;

import com.ment.abccard.domain.Card;
import com.ment.abccard.domain.CardText;
import com.ment.abccard.domain.Category;
import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import com.ment.abccard.repository.CardRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PlayerCardServiceTest {

    private CardRepository cards;
    private PlayerCardService service;
    private final Category players = new Category();

    @BeforeEach
    void setUp() {
        cards = mock(CardRepository.class);
        CategoryService categories = mock(CategoryService.class);
        players.setCode(Category.PLAYERS);
        when(categories.get(Category.PLAYERS)).thenReturn(players);
        when(cards.findByPlayerId(any())).thenReturn(Optional.empty());
        service = new PlayerCardService(cards, categories);
    }

    private static Player player(long id, String name) {
        Player p = new Player();
        p.setId(id);
        p.setName(name);
        p.setAvatar("🦊");
        return p;
    }

    private Card saved() {
        ArgumentCaptor<Card> captor = ArgumentCaptor.forClass(Card.class);
        verify(cards).save(captor.capture());
        return captor.getValue();
    }

    @Test
    void newPlayerGetsCardWithNameOnAllLevels() {
        service.sync(player(4, "Edith"), true);

        Card card = saved();
        assertThat(card.getPlayerId()).isEqualTo(4L);
        assertThat(card.getCategory()).isSameAs(players);
        assertThat(card.getLevels()).containsExactly(1, 2, 3, 4, 5);
        assertThat(card.getTexts()).extracting(CardText::getLanguage, CardText::getWord)
                .containsExactlyInAnyOrder(
                        org.assertj.core.groups.Tuple.tuple("sv", "EDITH"),
                        org.assertj.core.groups.Tuple.tuple("en", "EDITH"));
        assertThat(card.getImage()).isEqualTo("🦊");
        assertThat(card.hasPhoto()).isFalse();
        assertThat(card.displayImage()).isEqualTo("🦊");
    }

    @Test
    void renameUpdatesExistingCard() {
        Card existing = new Card();
        existing.setId(9L);
        existing.setPlayerId(4L);
        existing.setCategory(players);
        existing.replaceLevels(Set.of(1, 2, 3, 4, 5));
        existing.putText("sv", "EDITH");
        when(cards.findByPlayerId(4L)).thenReturn(Optional.of(existing));

        service.sync(player(4, "Elsa"), false);

        Card card = saved();
        assertThat(card).isSameAs(existing);
        assertThat(card.getTexts()).extracting(CardText::getWord).containsOnly("ELSA");
    }

    @Test
    void photoIsShownFromThePlayer() {
        Player p = player(4, "Edith");
        p.setPhoto(new byte[]{1});
        p.setPhotoContentType("image/jpeg");

        service.sync(p, true);

        Card card = saved();
        assertThat(card.hasPhoto()).isTrue();
        assertThat(card.displayImage()).startsWith("/api/players/4/photo?v=");
    }

    @Test
    void adminGetsNoCard() {
        Player admin = player(1, "Admin");
        admin.setRole(Role.ADMIN);

        service.sync(admin, true);

        verify(cards, never()).save(any());
    }
}
