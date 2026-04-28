Conexão front-end ↔ back-end

Como rodar o backend (FastAPI):
1. Abra um terminal na pasta front\ocr\backend
2. Crie um virtualenv (opcional): python -m venv .venv
3. Ative: .venv\Scripts\activate
4. Instale dependências: pip install -r requirements.txt
5. Execute: uvicorn app.main:app --host 0.0.0.0 --port 8000

Como rodar o frontend (Expo):
1. Abra um terminal na pasta front\ocr
2. Configure a variável de ambiente EXPO_PUBLIC_API_URL para apontar para a API
   - Em Windows PowerShell: $env:EXPO_PUBLIC_API_URL = 'http://10.0.2.2:8000'
   - Ou substitua no arquivo src\app\opencamera.tsx temporariamente
3. Rode: npm install
4. Rode: npm run start

Notas:
- Para emulador Android use 10.0.2.2 para se conectar ao host. Em dispositivo físico, use o IP da máquina (ex: http://192.168.0.6:8000).
- CORS já está habilitado no backend para permitir chamadas do frontend.
