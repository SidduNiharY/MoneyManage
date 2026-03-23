package com.moneymanage.controller;

import com.moneymanage.dto.TransactionDto;
import com.moneymanage.entity.User;
import com.moneymanage.service.AuthService;
import com.moneymanage.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final AuthService authService;

    @PostMapping("/upload")
    public ResponseEntity<TransactionDto.UploadResponse> uploadTransactions(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        User user = authService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(transactionService.uploadTransactions(file, user));
    }

    @GetMapping
    public ResponseEntity<Page<TransactionDto.TransactionResponse>> getTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        User user = authService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(transactionService.getTransactions(user.getId(), page, size));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<TransactionDto.DashboardResponse> getDashboard(Authentication authentication) {
        User user = authService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(transactionService.getDashboard(user.getId()));
    }
}
