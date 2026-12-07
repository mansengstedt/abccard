package com.ment.abccard.web.dto;

/**
 * @param correct            om svaret var rätt
 * @param correctSinceReward antal rätt sedan senaste belöning (för förloppsindikator)
 * @param rewardEvery        antal rätt som krävs för belöning (0 = av)
 * @param reward             belöning som just tjänades in, annars null
 */
public record AnswerResult(boolean correct, int correctSinceReward, int rewardEvery, RewardDto reward) {
}
