from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models import ParseResponse, CategorizeRequest, CategorizeResponse
from app.parser import parse_csv
from app.categorizer import categorize_merchants

router = APIRouter()


@router.post("/parse", response_model=ParseResponse)
async def parse_file(file: UploadFile = File(...)):
    """Parse an uploaded CSV file and extract transactions."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    allowed_extensions = ['.csv', '.txt']
    ext = '.' + file.filename.rsplit('.', 1)[-1].lower() if '.' in file.filename else ''
    if ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}. Supported: {allowed_extensions}")

    try:
        content = await file.read()
        transactions = parse_csv(content, file.filename)

        if not transactions:
            raise HTTPException(status_code=400, detail="No transactions found in the file. Please check the file format.")

        return ParseResponse(transactions=transactions)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse file: {str(e)}")


@router.post("/categorize", response_model=CategorizeResponse)
async def categorize(request: CategorizeRequest):
    """Categorize merchant names into spending categories using AI."""
    if not request.merchantNames:
        raise HTTPException(status_code=400, detail="No merchant names provided")

    try:
        categorizations = await categorize_merchants(request.merchantNames)
        return CategorizeResponse(categorizations=categorizations)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Categorization failed: {str(e)}")
