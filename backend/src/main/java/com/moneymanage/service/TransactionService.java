package com.moneymanage.service;

import com.moneymanage.dto.TransactionDto;
import com.moneymanage.entity.*;
import com.moneymanage.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UploadSessionRepository uploadSessionRepository;
    private final WebClient.Builder webClientBuilder;

    @Value("${app.ai-service.url}")
    private String aiServiceUrl;

    public TransactionDto.UploadResponse uploadTransactions(MultipartFile file, User user) {
        // Create upload session
        UploadSession session = UploadSession.builder()
                .user(user)
                .fileName(file.getOriginalFilename())
                .status("PROCESSING")
                .build();
        session = uploadSessionRepository.save(session);

        try {
            // Step 1: Send file to AI service for parsing
            WebClient client = webClientBuilder.baseUrl(aiServiceUrl).build();

            MultipartBodyBuilder bodyBuilder = new MultipartBodyBuilder();
            bodyBuilder.part("file", file.getResource());

            TransactionDto.AiParseResponse parseResponse = client.post()
                    .uri("/api/parse")
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(BodyInserters.fromMultipartData(bodyBuilder.build()))
                    .retrieve()
                    .bodyToMono(TransactionDto.AiParseResponse.class)
                    .block();

            if (parseResponse == null || parseResponse.getTransactions().isEmpty()) {
                session.setStatus("FAILED");
                uploadSessionRepository.save(session);
                throw new RuntimeException("No transactions found in the uploaded file");
            }

            // Step 2: Categorize merchants via AI
            List<String> merchantNames = parseResponse.getTransactions().stream()
                    .map(TransactionDto.ParsedTransaction::getMerchantName)
                    .distinct()
                    .collect(Collectors.toList());

            TransactionDto.CategorizeRequest catRequest = new TransactionDto.CategorizeRequest(merchantNames);

            TransactionDto.AiCategorizeResponse catResponse = client.post()
                    .uri("/api/categorize")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(catRequest)
                    .retrieve()
                    .bodyToMono(TransactionDto.AiCategorizeResponse.class)
                    .block();

            // Build merchant → category map
            Map<String, String> merchantCategoryMap = new HashMap<>();
            if (catResponse != null && catResponse.getCategorizations() != null) {
                for (TransactionDto.MerchantCategory mc : catResponse.getCategorizations()) {
                    merchantCategoryMap.put(mc.getMerchantName().toLowerCase(), mc.getCategory());
                }
            }

            // Step 3: Save transactions with categories
            List<Transaction> transactions = new ArrayList<>();
            DateTimeFormatter[] formats = {
                    DateTimeFormatter.ofPattern("yyyy-MM-dd"),
                    DateTimeFormatter.ofPattern("dd/MM/yyyy"),
                    DateTimeFormatter.ofPattern("dd-MM-yyyy"),
                    DateTimeFormatter.ofPattern("MM/dd/yyyy")
            };

            for (TransactionDto.ParsedTransaction pt : parseResponse.getTransactions()) {
                Category category = findOrCreateCategory(
                        merchantCategoryMap.getOrDefault(pt.getMerchantName().toLowerCase(), "Others"));

                LocalDate date = null;
                for (DateTimeFormatter fmt : formats) {
                    try {
                        date = LocalDate.parse(pt.getDate(), fmt);
                        break;
                    } catch (Exception ignored) {}
                }
                if (date == null) date = LocalDate.now();

                Transaction tx = Transaction.builder()
                        .user(user)
                        .merchantName(pt.getMerchantName())
                        .amount(BigDecimal.valueOf(pt.getAmount()))
                        .transactionDate(date)
                        .upiRef(pt.getUpiRef())
                        .rawDescription(pt.getDescription())
                        .category(category)
                        .uploadSession(session)
                        .build();
                transactions.add(tx);
            }

            transactionRepository.saveAll(transactions);

            session.setStatus("COMPLETED");
            session.setTotalTransactions(transactions.size());
            uploadSessionRepository.save(session);

            return TransactionDto.UploadResponse.builder()
                    .sessionId(session.getId())
                    .fileName(session.getFileName())
                    .totalTransactions(transactions.size())
                    .status("COMPLETED")
                    .build();

        } catch (Exception e) {
            log.error("Upload failed", e);
            session.setStatus("FAILED");
            uploadSessionRepository.save(session);
            throw new RuntimeException("Failed to process upload: " + e.getMessage());
        }
    }

    public Page<TransactionDto.TransactionResponse> getTransactions(Long userId, int page, int size) {
        return transactionRepository.findByUserIdOrderByTransactionDateDesc(userId, PageRequest.of(page, size))
                .map(this::toTransactionResponse);
    }

    public TransactionDto.DashboardResponse getDashboard(Long userId) {
        List<Transaction> allTx = transactionRepository.findByUserId(userId);

        BigDecimal totalSpending = allTx.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Category summary
        List<Object[]> catSummary = transactionRepository.getCategorySummary(userId);
        List<TransactionDto.CategorySummary> categorySummaries = catSummary.stream()
                .map(row -> {
                    String catName = row[0] != null ? (String) row[0] : "Others";
                    BigDecimal amount = (BigDecimal) row[1];
                    Category cat = categoryRepository.findByNameIgnoreCase(catName).orElse(null);
                    double percentage = totalSpending.compareTo(BigDecimal.ZERO) > 0
                            ? amount.divide(totalSpending, 4, RoundingMode.HALF_UP).doubleValue() * 100
                            : 0;
                    return TransactionDto.CategorySummary.builder()
                            .categoryName(catName)
                            .totalAmount(amount)
                            .color(cat != null ? cat.getColor() : "#6B7280")
                            .icon(cat != null ? cat.getIcon() : "📦")
                            .percentage(percentage)
                            .build();
                }).collect(Collectors.toList());

        // Monthly summary
        List<Object[]> monthlySummaryData = transactionRepository.getMonthlySummary(userId);
        List<TransactionDto.MonthlySummary> monthlySummaries = monthlySummaryData.stream()
                .map(row -> TransactionDto.MonthlySummary.builder()
                        .month((String) row[0])
                        .totalAmount((BigDecimal) row[1])
                        .build())
                .collect(Collectors.toList());

        // Recent transactions (last 10)
        Page<TransactionDto.TransactionResponse> recent = getTransactions(userId, 0, 10);

        return TransactionDto.DashboardResponse.builder()
                .totalSpending(totalSpending)
                .totalTransactions(allTx.size())
                .categorySummary(categorySummaries)
                .monthlySummary(monthlySummaries)
                .recentTransactions(recent.getContent())
                .build();
    }

    private Category findOrCreateCategory(String categoryName) {
        return categoryRepository.findByNameIgnoreCase(categoryName)
                .orElseGet(() -> {
                    Category newCat = Category.builder()
                            .name(categoryName)
                            .icon(getCategoryIcon(categoryName))
                            .color(getCategoryColor(categoryName))
                            .isSystem(false)
                            .build();
                    return categoryRepository.save(newCat);
                });
    }

    private TransactionDto.TransactionResponse toTransactionResponse(Transaction tx) {
        return TransactionDto.TransactionResponse.builder()
                .id(tx.getId())
                .merchantName(tx.getMerchantName())
                .amount(tx.getAmount())
                .transactionDate(tx.getTransactionDate())
                .upiRef(tx.getUpiRef())
                .rawDescription(tx.getRawDescription())
                .categoryName(tx.getCategory() != null ? tx.getCategory().getName() : "Others")
                .categoryColor(tx.getCategory() != null ? tx.getCategory().getColor() : "#6B7280")
                .categoryIcon(tx.getCategory() != null ? tx.getCategory().getIcon() : "📦")
                .build();
    }

    private String getCategoryIcon(String category) {
        return switch (category.toLowerCase()) {
            case "food & dining" -> "🍕";
            case "groceries" -> "🛒";
            case "shopping" -> "🛍️";
            case "transport" -> "🚗";
            case "entertainment" -> "🎬";
            case "bills & utilities" -> "💡";
            case "health" -> "🏥";
            case "education" -> "📚";
            case "transfers" -> "💸";
            default -> "📦";
        };
    }

    private String getCategoryColor(String category) {
        return switch (category.toLowerCase()) {
            case "food & dining" -> "#F59E0B";
            case "groceries" -> "#10B981";
            case "shopping" -> "#8B5CF6";
            case "transport" -> "#3B82F6";
            case "entertainment" -> "#EC4899";
            case "bills & utilities" -> "#F97316";
            case "health" -> "#EF4444";
            case "education" -> "#06B6D4";
            case "transfers" -> "#6366F1";
            default -> "#6B7280";
        };
    }
}
