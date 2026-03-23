package com.moneymanage.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class TransactionDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class TransactionResponse {
        private Long id;
        private String merchantName;
        private BigDecimal amount;
        private LocalDate transactionDate;
        private String upiRef;
        private String rawDescription;
        private String categoryName;
        private String categoryColor;
        private String categoryIcon;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CategorySummary {
        private String categoryName;
        private BigDecimal totalAmount;
        private String color;
        private String icon;
        private Double percentage;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MonthlySummary {
        private String month;
        private BigDecimal totalAmount;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DashboardResponse {
        private BigDecimal totalSpending;
        private Integer totalTransactions;
        private List<CategorySummary> categorySummary;
        private List<MonthlySummary> monthlySummary;
        private List<TransactionResponse> recentTransactions;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UploadResponse {
        private Long sessionId;
        private String fileName;
        private Integer totalTransactions;
        private String status;
    }

    // DTOs for AI service communication
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ParsedTransaction {
        private String merchantName;
        private Double amount;
        private String date;
        private String upiRef;
        private String description;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class AiParseResponse {
        private List<ParsedTransaction> transactions;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class CategorizeRequest {
        private List<String> merchantNames;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class MerchantCategory {
        private String merchantName;
        private String category;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class AiCategorizeResponse {
        private List<MerchantCategory> categorizations;
    }
}
