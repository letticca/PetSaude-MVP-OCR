import os
import tempfile
import logging
from paddleocr import PaddleOCR
from PIL import Image, ImageOps, ExifTags

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ocr = PaddleOCR(use_angle_cls=True, lang='pt')


def _correct_image_orientation(img: Image.Image) -> Image.Image:
    try:
        for orientation in ExifTags.TAGS.keys():
            if ExifTags.TAGS[orientation] == 'Orientation':
                break
        exif = img._getexif()
        if exif is not None:
            orientation_value = exif.get(orientation)
            if orientation_value == 3:
                img = img.rotate(180, expand=True)
            elif orientation_value == 6:
                img = img.rotate(270, expand=True)
            elif orientation_value == 8:
                img = img.rotate(90, expand=True)
    except Exception:
        # ignore if exif/orientation not available
        pass
    return img


def _preprocess_image(path: str) -> str:
    """Load image, fix orientation, convert to RGB, autocontrast and save to a temp JPEG file.
    Returns path to the processed image (may be same as input path).
    """
    try:
        img = Image.open(path)
    except Exception as e:
        logger.warning(f"Could not open image {path}: {e}")
        return path

    img = _correct_image_orientation(img)
    img = img.convert('RGB')

    # resize if very large to avoid memory issues
    max_dim = 2000
    if max(img.size) > max_dim:
        ratio = max_dim / max(img.size)
        new_size = (int(img.size[0] * ratio), int(img.size[1] * ratio))
        img = img.resize(new_size, Image.LANCZOS)

    try:
        img = ImageOps.autocontrast(img)
    except Exception:
        pass

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.jpg')
    tmp_path = tmp.name
    tmp.close()

    try:
        img.save(tmp_path, format='JPEG', quality=90)
        return tmp_path
    except Exception as e:
        logger.warning(f"Failed to save preprocessed image: {e}")
        try:
            os.unlink(tmp_path)
        except Exception:
            pass
        return path


def rodar_ocr(caminho_imagem: str):
    processed = None
    try:
        processed = _preprocess_image(caminho_imagem)
        logger.info(f"Running OCR on: {processed}")
        resultado = ocr.ocr(processed)
        return resultado
    finally:
        # cleanup temporary processed file if we created one
        try:
            if processed and processed != caminho_imagem and os.path.exists(processed):
                os.unlink(processed)
        except Exception:
            pass
