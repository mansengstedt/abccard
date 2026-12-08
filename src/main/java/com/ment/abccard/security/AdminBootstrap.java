package com.ment.abccard.security;

import com.ment.abccard.domain.Player;
import com.ment.abccard.domain.Role;
import com.ment.abccard.repository.PlayerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;

/**
 * Skapar en administratör vid start om ingen finns. Lösenordet tas från
 * {@code abccard.admin.password} (miljövariabel ABCCARD_ADMIN_PASSWORD); saknas det genereras
 * ett slumpat lösenord som skrivs i loggen en gång.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final PlayerRepository players;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminPassword;

    public AdminBootstrap(PlayerRepository players, PasswordEncoder passwordEncoder,
                          @Value("${abccard.admin.name:Admin}") String adminName,
                          @Value("${abccard.admin.password:}") String adminPassword) {
        this.players = players;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (players.existsByRole(Role.ADMIN)) {
            return;
        }
        String password = adminPassword;
        boolean generated = password == null || password.isBlank();
        if (generated) {
            byte[] bytes = new byte[9];
            new SecureRandom().nextBytes(bytes);
            password = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        }
        Player admin = new Player();
        admin.setName(adminName);
        admin.setAvatar("🔑");
        admin.setRole(Role.ADMIN);
        admin.setPasswordHash(passwordEncoder.encode(password));
        players.save(admin);
        if (generated) {
            log.warn("Skapade administratören '{}' med genererat lösenord: {}  "
                    + "(sätt ABCCARD_ADMIN_PASSWORD för att välja eget)", adminName, password);
        } else {
            log.info("Skapade administratören '{}'", adminName);
        }
    }
}
