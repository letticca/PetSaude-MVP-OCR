import requests

url = "http://127.0.0.1:8000/ocr"

files = {
    "file": open("ficha_cadastral.png", "rb")
}

response = requests.post(url, files=files)

print(response.json())