package com.ment.abccard.repository;

import com.ment.abccard.domain.CardPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardPhotoRepository extends JpaRepository<CardPhoto, Long> {
}
