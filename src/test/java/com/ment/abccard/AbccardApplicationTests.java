package com.ment.abccard;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Startar hela applikationen mot Postgres via compose.yaml (kräver Docker).
 */
@SpringBootTest(properties = "spring.docker.compose.skip.in-tests=false")
class AbccardApplicationTests {

    @Test
    void contextLoads() {
    }

}
