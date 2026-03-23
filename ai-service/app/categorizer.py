import os
import json
import re
from typing import List
from app.models import MerchantCategory

# Try to use Google Gemini via LangChain; fall back to rule-based if no API key
try:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_core.messages import HumanMessage, SystemMessage
    HAS_LANGCHAIN = True
except ImportError:
    HAS_LANGCHAIN = False


CATEGORIES = [
    "Food & Dining",
    "Groceries",
    "Shopping",
    "Transport",
    "Entertainment",
    "Bills & Utilities",
    "Health",
    "Education",
    "Transfers",
    "Others"
]

# Rule-based keyword mapping as fallback
KEYWORD_MAP = {
    "Food & Dining": [
        "swiggy", "zomato", "dominos", "pizza", "restaurant", "cafe", "hotel",
        "food", "biryani", "burger", "chicken", "dine", "eat", "kitchen",
        "dhaba", "bakery", "mcdonald", "kfc", "subway", "starbucks", "chai",
        "tea", "coffee", "juice", "ice cream", "sweet", "mess", "canteen"
    ],
    "Groceries": [
        "bigbasket", "blinkit", "zepto", "dmart", "grocery", "supermarket",
        "kirana", "vegetables", "fruits", "provision", "more", "jiomart",
        "reliance fresh", "spencer", "nature", "basket", "daily"
    ],
    "Shopping": [
        "amazon", "flipkart", "myntra", "ajio", "meesho", "snapdeal",
        "shopping", "store", "shop", "mart", "retail", "fashion", "clothing",
        "electronics", "mobile", "nykaa", "tata cliq", "croma"
    ],
    "Transport": [
        "uber", "ola", "rapido", "metro", "railway", "irctc", "bus",
        "petrol", "diesel", "fuel", "hp", "indian oil", "bharat petroleum",
        "parking", "toll", "fastag", "redbus", "auto"
    ],
    "Entertainment": [
        "netflix", "hotstar", "prime video", "spotify", "youtube", "jio cinema",
        "movie", "cinema", "pvr", "inox", "gaming", "play", "book my show",
        "ticket", "event", "concert"
    ],
    "Bills & Utilities": [
        "electricity", "water", "gas", "broadband", "internet", "wifi", "jio",
        "airtel", "vodafone", "vi", "bsnl", "bill", "recharge", "emi",
        "insurance", "rent", "maintenance", "society", "postpaid", "prepaid",
        "tata power", "adani"
    ],
    "Health": [
        "pharmacy", "medical", "hospital", "doctor", "clinic", "health",
        "medicine", "apollo", "medplus", "pharmeasy", "netmeds", "1mg",
        "lab", "diagnostic", "dental", "eye", "gym", "fitness"
    ],
    "Education": [
        "school", "college", "university", "course", "udemy", "coursera",
        "byjus", "unacademy", "tuition", "coaching", "book", "library",
        "education", "exam", "fee"
    ],
    "Transfers": [
        "transfer", "sent to", "payment to", "self", "bank", "neft", "imps",
        "rtgs", "upi"
    ]
}


async def categorize_merchants(merchant_names: List[str]) -> List[MerchantCategory]:
    """Categorize merchants using LLM (Gemini) or rule-based fallback."""
    api_key = os.getenv("GOOGLE_API_KEY", "")

    if HAS_LANGCHAIN and api_key and api_key != "your-api-key-here":
        return await categorize_with_llm(merchant_names, api_key)
    else:
        return categorize_with_rules(merchant_names)


async def categorize_with_llm(merchant_names: List[str], api_key: str) -> List[MerchantCategory]:
    """Use Google Gemini to categorize merchants."""
    try:
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            google_api_key=api_key,
            temperature=0
        )

        categories_str = ", ".join(CATEGORIES)
        merchants_str = "\n".join([f"- {name}" for name in merchant_names])

        system_msg = SystemMessage(content=f"""You are a financial transaction categorizer for Indian UPI payments.
Given merchant names from UPI transactions, categorize each into EXACTLY one of these categories:
{categories_str}

Respond in JSON format as a list of objects with "merchantName" and "category" fields.
Example: [{{"merchantName": "Swiggy", "category": "Food & Dining"}}]
Only respond with the JSON array, no other text.""")

        human_msg = HumanMessage(content=f"""Categorize these merchants:
{merchants_str}""")

        response = llm.invoke([system_msg, human_msg])
        content = response.content.strip()

        # Extract JSON from response (handle markdown code blocks)
        json_match = re.search(r'\[.*\]', content, re.DOTALL)
        if json_match:
            data = json.loads(json_match.group())
            return [MerchantCategory(merchantName=item["merchantName"], category=item["category"]) for item in data]
        else:
            # Fallback to rules if LLM response is unparseable
            return categorize_with_rules(merchant_names)

    except Exception as e:
        print(f"LLM categorization failed: {e}, falling back to rules")
        return categorize_with_rules(merchant_names)


def categorize_with_rules(merchant_names: List[str]) -> List[MerchantCategory]:
    """Rule-based categorization using keyword matching."""
    results = []

    for merchant in merchant_names:
        category = categorize_single(merchant)
        results.append(MerchantCategory(merchantName=merchant, category=category))

    return results


def categorize_single(merchant_name: str) -> str:
    """Categorize a single merchant using keyword matching."""
    name_lower = merchant_name.lower()

    for category, keywords in KEYWORD_MAP.items():
        for keyword in keywords:
            if keyword in name_lower:
                return category

    return "Others"
