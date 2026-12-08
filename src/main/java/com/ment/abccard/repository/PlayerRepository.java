package com.ment.abccard.repository;

import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlayerRepository extends JpaRepository<Player, Long> {

    List<Player> findAllByOrderByCreatedAtAsc();

    long countByRole(Role role);

    boolean existsByRole(Role role);

    Optional<Player> findByIdAndRole(Long id, Role role);
}
