"""Tests for the categorizer module."""
import pytest
from app.categorizer import categorize_single, categorize_with_rules


class TestCategorizeSingle:
    """Test rule-based categorization for individual merchants."""

    def test_food_swiggy(self):
        assert categorize_single("Swiggy Delivery") == "Food & Dining"

    def test_food_zomato(self):
        assert categorize_single("Zomato Order") == "Food & Dining"

    def test_food_dominos(self):
        assert categorize_single("Dominos Pizza") == "Food & Dining"

    def test_groceries_bigbasket(self):
        assert categorize_single("BigBasket Groceries") == "Groceries"

    def test_groceries_dmart(self):
        assert categorize_single("DMart Store") == "Groceries"

    def test_shopping_amazon(self):
        assert categorize_single("Amazon Pay India") == "Shopping"

    def test_shopping_flipkart(self):
        assert categorize_single("Flipkart Shopping") == "Shopping"

    def test_transport_uber(self):
        assert categorize_single("Uber India") == "Transport"

    def test_transport_ola(self):
        assert categorize_single("Ola Ride") == "Transport"

    def test_entertainment_netflix(self):
        assert categorize_single("Netflix Subscription") == "Entertainment"

    def test_entertainment_spotify(self):
        assert categorize_single("Spotify Premium") == "Entertainment"

    def test_bills_electricity(self):
        assert categorize_single("BESCOM Electricity") == "Bills & Utilities"

    def test_bills_airtel(self):
        assert categorize_single("Airtel Recharge") == "Bills & Utilities"

    def test_health_apollo(self):
        assert categorize_single("Apollo Pharmacy") == "Health"

    def test_education_udemy(self):
        assert categorize_single("Udemy Course") == "Education"

    def test_transfers(self):
        assert categorize_single("Transfer to Rahul") == "Transfers"

    def test_unknown_merchant(self):
        assert categorize_single("Random Unknown Merchant XYZ") == "Others"

    def test_case_insensitive(self):
        assert categorize_single("SWIGGY FOOD") == "Food & Dining"


class TestCategorizeWithRules:
    """Test bulk rule-based categorization."""

    def test_multiple_merchants(self):
        merchants = ["Swiggy", "Amazon", "Uber", "Netflix"]
        results = categorize_with_rules(merchants)
        assert len(results) == 4
        assert results[0].category == "Food & Dining"
        assert results[1].category == "Shopping"
        assert results[2].category == "Transport"
        assert results[3].category == "Entertainment"

    def test_preserves_merchant_names(self):
        merchants = ["Swiggy Delivery"]
        results = categorize_with_rules(merchants)
        assert results[0].merchantName == "Swiggy Delivery"

    def test_empty_list(self):
        results = categorize_with_rules([])
        assert len(results) == 0
