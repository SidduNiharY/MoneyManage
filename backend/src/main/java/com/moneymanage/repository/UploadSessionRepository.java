package com.moneymanage.repository;

import com.moneymanage.entity.UploadSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UploadSessionRepository extends JpaRepository<UploadSession, Long> {
    List<UploadSession> findByUserIdOrderByUploadedAtDesc(Long userId);
}
