package com.ment.abccard;

import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Startar hela applikationen mot Postgres via compose.yaml (kräver Docker).
 */
@SpringBootTest(properties = "spring.docker.compose.skip.in-tests=false")
@Slf4j
class AbccardApplicationTests {

    @Test
    void contextLoads() {
        log.info("Testen startar hela applikationen mot Postgres via compose.yaml (kräver Docker).");
    }

}
