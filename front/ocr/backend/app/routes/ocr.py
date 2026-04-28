from fastapi import APIRouter, UploadFile, File
import shutil
import os
import logging

from fastapi.encoders import jsonable_encoder
from app.services.ocr_service import rodar_ocr
from app.services.parser import extrair_dados

logger = logging.getLogger(__name__)
router = APIRouter()

UPLOAD_DIR = "uploads"

@router.post("/ocr")
async def processar_ocr(file: UploadFile = File(...)):
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    # salva arquivo
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        size = os.path.getsize(file_path)
    except Exception:
        size = None

    logger.info(f"Received upload: {file.filename} size={size}")

    # roda OCR
    resultado_ocr = rodar_ocr(file_path)

    # extrai dados
    dados = extrair_dados(resultado_ocr)

    return {
        "status": "ok",
        "dados": dados
    }

@router.post("/ocr/raw")
async def raw_ocr(file: UploadFile = File(...)):
    """Retorna o resultado cru do PaddleOCR (caixas, texto, confiança) para depuração."""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    # salva arquivo
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        size = os.path.getsize(file_path)
    except Exception:
        size = None

    logger.info(f"Received raw upload: {file.filename} size={size}")

    # roda OCR e retorna o resultado bruto (convertido para JSON serializável)
    resultado_ocr = rodar_ocr(file_path)
    return {
        "status": "ok",
        "raw": jsonable_encoder(resultado_ocr)
    }
