import React, { useState } from 'react';
import './importfile.css';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export default function ImportfileWeb() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) => {
    setFile(e.target.files?.[0] ?? null);
  };

  const upload = async () => {
    if (!file) {
      alert('Selecione uma imagem antes de enviar.');
      return;
    }

    setLoading(true);
    const fd = new FormData();
    fd.append('file', file);

    try {
      const res = await fetch(`${API_BASE_URL}/ocr`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      setResult(json);
    } catch (err: any) {
      alert('Erro ao conectar ao backend: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="importfileContainer">
      <h2>Upload para OCR (Web)</h2>
      <label htmlFor="file-upload">Selecione uma imagem</label>
      <input id="file-upload" type="file" accept="image/*" onChange={handleChange} />
      <button onClick={upload} disabled={loading} className="importfileButton">
        {loading ? 'Enviando...' : 'Enviar para OCR'}
      </button>

      {result && (
        <pre className="importfileResult">{JSON.stringify(result, null, 2)}</pre>
      )}
    </div>
  );
}
