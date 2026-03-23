"""Tests for the FastAPI routes."""
import pytest
from fastapi.testclient import TestClient
from main import app


client = TestClient(app)


class TestHealthEndpoint:
    """Test /api/health endpoint."""

    def test_health_returns_up(self):
        response = client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "UP"
        assert data["service"] == "moneymanage-ai"


class TestParseEndpoint:
    """Test /api/parse endpoint."""

    def test_parse_valid_csv(self):
        csv_content = (
            "Date,Description,Amount,UPI Reference\n"
            "2026-01-05,Swiggy Delivery,349.00,UPI123456789\n"
        )
        response = client.post(
            "/api/parse",
            files={"file": ("test.csv", csv_content.encode(), "text/csv")},
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data["transactions"]) == 1
        assert data["transactions"][0]["merchantName"] == "Swiggy Delivery"

    def test_parse_no_file(self):
        response = client.post("/api/parse")
        assert response.status_code == 422  # Validation error

    def test_parse_unsupported_file_type(self):
        response = client.post(
            "/api/parse",
            files={"file": ("test.pdf", b"fake pdf content", "application/pdf")},
        )
        assert response.status_code == 400

    def test_parse_empty_csv(self):
        csv_content = "Date,Description,Amount,UPI Reference\n"
        response = client.post(
            "/api/parse",
            files={"file": ("empty.csv", csv_content.encode(), "text/csv")},
        )
        assert response.status_code in (400, 500)  # Empty CSV may raise parsing error


class TestCategorizeEndpoint:
    """Test /api/categorize endpoint."""

    def test_categorize_merchants(self):
        response = client.post(
            "/api/categorize",
            json={"merchantNames": ["Swiggy", "Amazon", "Uber"]},
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data["categorizations"]) == 3
        categories = {c["merchantName"]: c["category"] for c in data["categorizations"]}
        assert categories["Swiggy"] == "Food & Dining"
        assert categories["Amazon"] == "Shopping"
        assert categories["Uber"] == "Transport"

    def test_categorize_empty_list(self):
        response = client.post(
            "/api/categorize",
            json={"merchantNames": []},
        )
        assert response.status_code == 400
