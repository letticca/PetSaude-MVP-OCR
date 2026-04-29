import re
import logging

logger = logging.getLogger(__name__)

LABEL_ALIASES = {
    "nome": ["nome"],
    "cpf": ["cpf"],
    "rg": ["rg"],
    "cidade": ["cidade"],
    "cep": ["cep"],
    "endereco": ["endereco", "endereço"],
    "telefone": ["telefone", "fone"],
    "celular": ["celular", "cel"],
    "email": ["email", "e mail", "e-mail", "mail"]
}

# =========================
# 🔥 LIMPEZA
# =========================
def limpar_texto(texto):
    texto = texto.lower().strip()
    texto = texto.replace(":", "")
    texto = texto.replace("-", "")
    texto = texto.replace("_", "")
    texto = " ".join(texto.split())
    return texto

def contem_label(texto, label):
    texto_limpo = limpar_texto(texto)
    aliases = LABEL_ALIASES.get(label, [label])
    return any(alias in texto_limpo for alias in aliases)

# =========================
# 🔥 EXTRAÇÃO INLINE
# =========================
def extrair_valor_inline(texto):
    if ":" in texto:
        partes = texto.split(":", 1)
        valor = partes[1].strip()

        # remove espaços extras
        valor = valor.strip()

        return valor if valor else None
    return None

# =========================
# 🔥 VALIDAÇÕES
# =========================
def validar_cpf(texto):
    return bool(re.search(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}", texto))

def validar_email(texto):
    return bool(re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", texto))

def extrair_email(texto):
    match = re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", texto)
    return match.group(0) if match else None

def validar_telefone(texto):
    return bool(re.search(r"\(?\d{2}\)?\s?\d{4,5}-?\d{4}", texto))

def validar_rg(texto):
    # RG simples: números, evita email
    return bool(re.search(r"\d{5,}", texto)) and not validar_email(texto)

# =========================
# 🔥 POSIÇÃO
# =========================
def distancia_horizontal(box1, box2):
    return box2[0][0] - box1[1][0]

def mesma_linha(box1, box2, tolerancia=25):
    return abs(box1[0][1] - box2[0][1]) < tolerancia

def parece_valor(texto):
    if not texto:
        return False

    texto = texto.strip()

    for label in LABEL_ALIASES:
        if contem_label(texto, label):
            return False

    if not re.search(r"[a-zA-Z0-9@.]", texto):
        return False

    return True

# =========================
# 🚀 FUNÇÃO PRINCIPAL
# =========================
def extrair_dados(resultado_ocr):
    elementos = []

    # normalize possible variations of paddleocr output
    try:
        linhas = []
        if isinstance(resultado_ocr, list) and len(resultado_ocr) > 0:
            if isinstance(resultado_ocr[0], list):
                linhas = resultado_ocr[0]
            else:
                linhas = resultado_ocr
        else:
            linhas = []

        for linha in linhas:
            try:
                texto = linha[1][0]
                box = linha[0]
                elementos.append({"texto": texto, "box": box})
            except Exception:
                try:
                    texto = str(linha)
                    elementos.append({"texto": texto, "box": [[0, 0], [0, 0]]})
                except Exception:
                    continue
    except Exception as e:
        logger.exception("Erro ao normalizar resultado_ocr: %s", e)

    dados = {"nome": "", "cpf": "", "rg": "", "cidade": "", "cep": "", "endereco": "", "telefone": "", "celular": "", "email": ""}

    # build full text for global fallbacks
    full_text = " \n".join([e.get("texto", "") for e in elementos])

    # PASSO 1: INLINE and glued-label handling
    for elem in elementos:
        texto = elem.get("texto", "")
        for label in dados.keys():
            if dados[label]:
                continue
            if contem_label(texto, label):
                # try colon style
                valor = extrair_valor_inline(texto)
                # try glued label like 'CPF613...' or 'EMAILabc@...'
                if not valor:
                    try:
                        # strip leading label if glued
                        aliases = LABEL_ALIASES.get(label, [label])
                        for alias in aliases:
                            low = texto.lower()
                            if low.startswith(alias):
                                rem = texto[len(alias):].lstrip(' :.-')
                                if rem:
                                    valor = rem
                                    break
                    except Exception:
                        valor = None

                if valor:
                    # cleanup and validate
                    if label == "cpf":
                        m = re.search(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}", valor)
                        if m:
                            dados[label] = m.group(0)
                        else:
                            continue
                    elif label == "email":
                        email = extrair_email(valor) or extrair_email(texto) or extrair_email(full_text)
                        if email:
                            dados[label] = email
                        else:
                            continue
                    elif label in ["telefone", "celular"]:
                        m = re.search(r"\(?\d{2}\)?\s?\d{4,5}-?\d{4}", valor)
                        if m:
                            dados[label] = m.group(0)
                        else:
                            continue
                    else:
                        dados[label] = valor.strip()
                    break

    # PASSO 2: À DIREITA (positional)
    for elem in elementos:
        texto = elem.get("texto", "")
        for label in dados.keys():
            if dados[label]:
                continue
            if contem_label(texto, label):
                melhor_valor = ""
                menor_dist = float("inf")
                for outro in elementos:
                    if outro == elem:
                        continue
                    if not mesma_linha(elem.get("box"), outro.get("box")):
                        continue
                    try:
                        dist = distancia_horizontal(elem.get("box"), outro.get("box"))
                    except Exception:
                        dist = float('inf')
                    if dist <= 10 or dist > 800:
                        continue
                    if not parece_valor(outro.get("texto", "")):
                        continue
                    texto2 = outro.get("texto", "")
                    # validate per label
                    if label == "cpf":
                        m = re.search(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}", texto2)
                        if not m:
                            continue
                        val = m.group(0)
                    elif label == "email":
                        m = extrair_email(texto2)
                        if not m:
                            continue
                        val = m
                    elif label in ["telefone", "celular"]:
                        m = re.search(r"\(?\d{2}\)?\s?\d{4,5}-?\d{4}", texto2)
                        if not m:
                            continue
                        val = m.group(0)
                    else:
                        val = texto2
                    if dist < menor_dist:
                        menor_dist = dist
                        melhor_valor = val
                if melhor_valor:
                    dados[label] = melhor_valor.strip()

    # PASSO 3: FALLBACK GLOBAL (search full_text)
    if not dados["email"]:
        email = extrair_email(full_text)
        if email:
            dados["email"] = email

    if not dados["cpf"]:
        m = re.search(r"\d{3}\.\d{3}\.\d{3}-\d{2}", full_text)
        if m:
            dados["cpf"] = m.group(0)

    if not dados["telefone"]:
        m = re.search(r"\(?\d{2}\)?\s?\d{4,5}-?\d{4}", full_text)
        if m:
            dados["telefone"] = m.group(0)

    # try extract address
    if not dados["endereco"]:
        # look for street-like patterns
        addr = None
        m = re.search(r"\b(?:rua|r\.?|avenida|av\.?|travessa|tv\.?|trav\.?|rodovia|rod)\s+[A-Za-z0-9\s\.,\-]+\d{1,4}", full_text, re.IGNORECASE)
        if m:
            addr = m.group(0).strip()
        else:
            m2 = re.search(r"(?:endereco|endereço)\s*[:\-]?\s*([A-Za-z0-9\s\.,\-]{5,120})", full_text, re.IGNORECASE)
            if m2:
                addr = m2.group(1).split('\n')[0].split(',')[0].strip()
        if addr:
            dados["endereco"] = addr

    # final cleanup: normalize email/cpf
    if dados["cpf"]:
        dados["cpf"] = dados["cpf"].strip()
    if dados["email"]:
        # normalize and prefer extracting a raw email if present anywhere in the value
        dados["email"] = str(dados["email"]).strip()
        # try to extract a valid email first (handles values like 'EMAIL:foo@bar' or noisy OCR output)
        m = extrair_email(dados["email"])
        if m:
            dados["email"] = m
        else:
            # aggressively remove repeated/varied 'email' prefixes (EMAIL, E-MAIL, e mail, mail) and surrounding punctuation
            dados["email"] = re.sub(r"(?i)^(?:e[\s-]*mail|email|mail)[:\s\-_.]*+", "", dados["email"]) 
            dados["email"] = dados["email"].strip()


    # try name heuristics: if name empty, take line before cpf
    if not dados["nome"] and dados["cpf"]:
        parts = full_text.split('\n')
        for i, line in enumerate(parts):
            if dados["cpf"] in line:
                if i > 0:
                    candidate = parts[i-1].strip()
                    if candidate and not any(contem_label(candidate, l) for l in LABEL_ALIASES):
                        dados["nome"] = candidate
                break

    return dados