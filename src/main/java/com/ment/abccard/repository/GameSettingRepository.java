package com.ment.abccard.repository;

import com.ment.abccard.domain.GameSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GameSettingRepository extends JpaRepository<GameSetting, String> {
}
