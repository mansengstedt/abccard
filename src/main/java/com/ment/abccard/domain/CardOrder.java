package com.ment.abccard.domain;

/**
 * Ordningen korten visas i.
 * RANDOM: viktad slumpning (kort som visats ofta under sessionen får mindre chans).
 * SORTED: i bokstavsordning efter ordet på spelarens språk; efter sista kortet börjar det om.
 */
public enum CardOrder {
    RANDOM,
    SORTED
}
