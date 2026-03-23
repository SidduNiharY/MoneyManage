package com.moneymanage.config;

import com.moneymanage.entity.Category;
import com.moneymanage.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    @Override
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            List<Category> defaults = List.of(
                Category.builder().name("Food & Dining").icon("🍕").color("#F59E0B").isSystem(true).build(),
                Category.builder().name("Groceries").icon("🛒").color("#10B981").isSystem(true).build(),
                Category.builder().name("Shopping").icon("🛍️").color("#8B5CF6").isSystem(true).build(),
                Category.builder().name("Transport").icon("🚗").color("#3B82F6").isSystem(true).build(),
                Category.builder().name("Entertainment").icon("🎬").color("#EC4899").isSystem(true).build(),
                Category.builder().name("Bills & Utilities").icon("💡").color("#F97316").isSystem(true).build(),
                Category.builder().name("Health").icon("🏥").color("#EF4444").isSystem(true).build(),
                Category.builder().name("Education").icon("📚").color("#06B6D4").isSystem(true).build(),
                Category.builder().name("Transfers").icon("💸").color("#6366F1").isSystem(true).build(),
                Category.builder().name("Others").icon("📦").color("#6B7280").isSystem(true).build()
            );
            categoryRepository.saveAll(defaults);
        }
    }
}
