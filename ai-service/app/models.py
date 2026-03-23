from pydantic import BaseModel
from typing import List, Optional

class ParsedTransaction(BaseModel):
    merchantName: str
    amount: float
    date: str
    upiRef: Optional[str] = None
    description: Optional[str] = None

class ParseResponse(BaseModel):
    transactions: List[ParsedTransaction]

class CategorizeRequest(BaseModel):
    merchantNames: List[str]

class MerchantCategory(BaseModel):
    merchantName: str
    category: str

class CategorizeResponse(BaseModel):
    categorizations: List[MerchantCategory]
