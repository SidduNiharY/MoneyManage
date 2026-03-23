"""Tests for the CSV parser module."""
import pytest
from app.parser import parse_csv, extract_amount, clean_merchant_name, detect_column_mapping


class TestParseCSV:
    """Test CSV parsing with various formats."""

    def test_parse_standard_csv(self):
        """Standard CSV with Date, Description, Amount, UPI Reference columns."""
        csv_content = (
            b"Date,Description,Amount,UPI Reference\n"
            b"2026-01-05,Swiggy Delivery,349.00,UPI123456789\n"
            b"2026-01-06,Amazon Pay India,1299.00,UPI223456790\n"
        )
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 2
        assert result[0].merchantName == "Swiggy Delivery"
        assert result[0].amount == 349.0
        assert result[0].date == "2026-01-05"

    def test_parse_with_rupee_symbol(self):
        """CSV with ₹ currency symbol in amounts."""
        csv_content = (
            "Date,Description,Amount,UPI Reference\n"
            "2026-01-05,Zomato,₹425.00,UPI1234\n"
        ).encode("utf-8")
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 1
        assert result[0].amount == 425.0

    def test_parse_with_commas_in_amount(self):
        """CSV with comma-separated amounts (e.g., 1,299.00)."""
        csv_content = (
            b"Date,Description,Amount,UPI Reference\n"
            b'2026-01-06,Flipkart,"1,299.00",UPI1234\n'
        )
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 1
        assert result[0].amount == 1299.0

    def test_parse_empty_csv(self):
        """CSV with headers but no data rows."""
        csv_content = b"Date,Description,Amount,UPI Reference\n"
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 0

    def test_parse_skips_zero_amount(self):
        """Rows with zero amount should be skipped."""
        csv_content = (
            b"Date,Description,Amount,UPI Reference\n"
            b"2026-01-05,Swiggy,0.00,UPI1234\n"
            b"2026-01-06,Zomato,425.00,UPI5678\n"
        )
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 1
        assert result[0].merchantName == "Zomato"

    def test_parse_alternative_column_names(self):
        """CSV with alternative column names (Payee, Debit, Transaction Date)."""
        csv_content = (
            b"Transaction Date,Payee,Debit,Ref\n"
            b"2026-01-05,Uber India,187.50,REF123\n"
        )
        result = parse_csv(csv_content, "test.csv")
        assert len(result) == 1
        assert result[0].merchantName == "Uber India"
        assert result[0].amount == 187.5


class TestExtractAmount:
    """Test amount extraction from various formats."""

    def test_integer(self):
        assert extract_amount(500) == 500.0

    def test_float(self):
        assert extract_amount(349.50) == 349.5

    def test_string_number(self):
        assert extract_amount("1299.00") == 1299.0

    def test_currency_symbol(self):
        assert extract_amount("₹425.00") == 425.0

    def test_comma_separated(self):
        assert extract_amount("1,500.00") == 1500.0

    def test_negative_value(self):
        assert extract_amount(-350.0) == 350.0

    def test_invalid_returns_zero(self):
        assert extract_amount("not-a-number") == 0.0


class TestCleanMerchantName:
    """Test merchant name cleaning."""

    def test_removes_upi_id(self):
        assert clean_merchant_name("Swiggy@ybl") == "Swiggy"

    def test_strips_whitespace(self):
        assert clean_merchant_name("  Amazon Pay India  ") == "Amazon Pay India"

    def test_removes_extra_spaces(self):
        assert clean_merchant_name("Uber   India") == "Uber India"

    def test_empty_returns_unknown(self):
        assert clean_merchant_name("") == "Unknown"

    def test_strips_special_chars(self):
        assert clean_merchant_name("- Swiggy -") == "Swiggy"


class TestDetectColumnMapping:
    """Test column name detection."""

    def test_standard_columns(self):
        cols = ["date", "description", "amount", "upi reference"]
        mapping = detect_column_mapping(cols)
        assert mapping is not None
        assert mapping["date"] == "date"
        assert mapping["merchant"] == "description"
        assert mapping["amount"] == "amount"

    def test_alternative_columns(self):
        cols = ["transaction date", "payee", "debit", "ref"]
        mapping = detect_column_mapping(cols)
        assert mapping is not None
        assert mapping["merchant"] == "payee"
        assert mapping["amount"] == "debit"

    def test_insufficient_columns(self):
        cols = ["name", "value"]
        mapping = detect_column_mapping(cols)
        assert mapping is None
