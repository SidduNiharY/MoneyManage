package com.moneymanage.repository;

import com.moneymanage.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByUserIdOrderByTransactionDateDesc(Long userId, Pageable pageable);

    List<Transaction> findByUserId(Long userId);

    @Query("SELECT t.category.name, SUM(t.amount) FROM Transaction t " +
           "WHERE t.user.id = :userId GROUP BY t.category.name ORDER BY SUM(t.amount) DESC")
    List<Object[]> getCategorySummary(@Param("userId") Long userId);

    @Query("SELECT FUNCTION('TO_CHAR', t.transactionDate, 'YYYY-MM'), SUM(t.amount) " +
           "FROM Transaction t WHERE t.user.id = :userId " +
           "GROUP BY FUNCTION('TO_CHAR', t.transactionDate, 'YYYY-MM') " +
           "ORDER BY FUNCTION('TO_CHAR', t.transactionDate, 'YYYY-MM') DESC")
    List<Object[]> getMonthlySummary(@Param("userId") Long userId);
}
