package com.ment.abccard.domain;

/**
 * Hur barnet svarar. I första versionen är bara CLICK implementerat i frontend,
 * men backend tar redan emot talat svar (spokenText) för VOICE/BOTH.
 */
public enum InputMode {
    CLICK,
    VOICE,
    BOTH
}
