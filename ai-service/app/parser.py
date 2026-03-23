import pandas as pd
import io
import re
from typing import List
from app.models import ParsedTransaction


def parse_csv(file_content: bytes, filename: str) -> List[ParsedTransaction]:
    """
    Parse CSV transaction exports from various UPI apps.
    Supports: Google Pay, PhonePe, Paytm, and generic bank statement CSVs.
    """
    try:
        # Try different encodings
        for encoding in ['utf-8', 'latin-1', 'cp1252']:
            try:
                content = file_content.decode(encoding)
                break
            except UnicodeDecodeError:
                continue
        else:
            content = file_content.decode('utf-8', errors='ignore')

        df = pd.read_csv(io.StringIO(content))
        df.columns = df.columns.str.strip().str.lower()

        transactions = []

        # Try to detect the format and map columns
        col_mapping = detect_column_mapping(df.columns.tolist())

        if col_mapping:
            for _, row in df.iterrows():
                try:
                    merchant = str(row.get(col_mapping['merchant'], 'Unknown')).strip()
                    amount = extract_amount(row.get(col_mapping['amount'], 0))
                    date = str(row.get(col_mapping['date'], '')).strip()
                    upi_ref = str(row.get(col_mapping.get('upi_ref', ''), '')).strip() if col_mapping.get('upi_ref') else None
                    description = str(row.get(col_mapping.get('description', ''), '')).strip() if col_mapping.get('description') else None

                    if merchant and merchant != 'nan' and amount > 0:
                        transactions.append(ParsedTransaction(
                            merchantName=clean_merchant_name(merchant),
                            amount=amount,
                            date=date,
                            upiRef=upi_ref if upi_ref and upi_ref != 'nan' else None,
                            description=description if description and description != 'nan' else None
                        ))
                except Exception:
                    continue
        else:
            # Fallback: try to parse any CSV with reasonable column guessing
            transactions = parse_generic_csv(df)

        return transactions

    except Exception as e:
        raise ValueError(f"Failed to parse CSV: {str(e)}")


def detect_column_mapping(columns: List[str]) -> dict:
    """Map column names to standard fields based on common UPI export formats."""
    mapping = {}

    # Merchant/Payee name patterns
    merchant_patterns = ['merchant', 'payee', 'name', 'to', 'paid to', 'beneficiary',
                         'receiver', 'description', 'narration', 'particulars', 'remarks']
    for col in columns:
        for pattern in merchant_patterns:
            if pattern in col:
                mapping['merchant'] = col
                break
        if 'merchant' in mapping:
            break

    # Amount patterns
    amount_patterns = ['amount', 'debit', 'withdrawal', 'money', 'paid', 'value', 'sum']
    for col in columns:
        for pattern in amount_patterns:
            if pattern in col:
                mapping['amount'] = col
                break
        if 'amount' in mapping:
            break

    # Date patterns
    date_patterns = ['date', 'time', 'timestamp', 'transaction date', 'txn date']
    for col in columns:
        for pattern in date_patterns:
            if pattern in col:
                mapping['date'] = col
                break
        if 'date' in mapping:
            break

    # UPI Ref patterns
    ref_patterns = ['upi', 'ref', 'reference', 'txn id', 'transaction id', 'utr']
    for col in columns:
        for pattern in ref_patterns:
            if pattern in col:
                mapping['upi_ref'] = col
                break
        if 'upi_ref' in mapping:
            break

    # Description/narration patterns
    desc_patterns = ['note', 'narration', 'remark', 'comment', 'message']
    for col in columns:
        for pattern in desc_patterns:
            if pattern in col and col != mapping.get('merchant'):
                mapping['description'] = col
                break
        if 'description' in mapping:
            break

    # Need at least merchant, amount, and date
    if all(k in mapping for k in ['merchant', 'amount', 'date']):
        return mapping
    return None


def parse_generic_csv(df: pd.DataFrame) -> List[ParsedTransaction]:
    """Fallback parser that tries to extract transactions from any CSV."""
    transactions = []
    cols = df.columns.tolist()

    if len(cols) < 2:
        return transactions

    # Heuristic: find the column with the most string variety (likely merchant)
    # and the column with numbers (likely amount)
    string_col = None
    number_col = None
    date_col = None

    for col in cols:
        sample = df[col].dropna()
        if len(sample) == 0:
            continue

        # Check if numeric
        try:
            pd.to_numeric(sample.astype(str).str.replace(',', '').str.replace('₹', '').str.strip())
            if number_col is None:
                number_col = col
        except (ValueError, TypeError):
            pass

        # Check if date-like
        if date_col is None:
            try:
                pd.to_datetime(sample.head(5))
                date_col = col
            except (ValueError, TypeError):
                pass

        # String column (highest cardinality)
        if string_col is None and sample.dtype == object:
            string_col = col

    if string_col and number_col:
        for _, row in df.iterrows():
            try:
                merchant = str(row[string_col]).strip()
                amount = extract_amount(row[number_col])
                date = str(row[date_col]) if date_col else ''

                if merchant and merchant != 'nan' and amount > 0:
                    transactions.append(ParsedTransaction(
                        merchantName=clean_merchant_name(merchant),
                        amount=amount,
                        date=date
                    ))
            except Exception:
                continue

    return transactions


def extract_amount(value) -> float:
    """Extract numeric amount from various formats."""
    try:
        if isinstance(value, (int, float)):
            return abs(float(value))
        s = str(value).strip()
        # Remove currency symbols and commas
        s = re.sub(r'[₹$€,\s]', '', s)
        # Handle negative values in parentheses
        if s.startswith('(') and s.endswith(')'):
            s = s[1:-1]
        return abs(float(s))
    except (ValueError, TypeError):
        return 0.0


def clean_merchant_name(name: str) -> str:
    """Clean and normalize merchant names."""
    # Remove UPI IDs
    name = re.sub(r'@[\w.]+', '', name)
    # Remove extra whitespace
    name = re.sub(r'\s+', ' ', name).strip()
    # Remove leading/trailing special chars
    name = name.strip('-_. ')
    return name if name else 'Unknown'
