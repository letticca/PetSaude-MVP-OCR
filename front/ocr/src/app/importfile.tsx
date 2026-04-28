import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.13:8000';

export default function Importfile() {
  const router = useRouter();
  const [image, setImage] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permissão', 'Precisamos de permissão para acessar a galeria.');
        return;
      }

      const res: any = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      // new API returns { canceled, assets } or older returns { cancelled, uri }
      const uri = res.assets ? res.assets[0].uri : res.uri;
      if (!uri) return;
      setImage({ uri });
      setResult(null);
    } catch (err: any) {
      Alert.alert('Erro', 'Não foi possível abrir a galeria: ' + (err.message || err));
    }
  };

  const uploadImage = async () => {
    if (!image?.uri) {
      Alert.alert('Aviso', 'Selecione uma imagem primeiro.');
      return;
    }

    setLoading(true);
    const uri = image.uri;
    const filename = uri.split('/').pop() || `photo_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1] : 'jpg';
    const type = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

    const formData: any = new FormData();
    formData.append('file', { uri, name: filename, type });

    try {
      const res = await fetch(`${API_BASE_URL}/ocr`, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });
      const json = await res.json();
      setResult(json);
    } catch (err: any) {
      Alert.alert('Erro', 'Falha ao conectar com backend: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload (Mobile)</Text>
      <Text style={styles.text}>Use a câmera ou selecione uma imagem da galeria.</Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/opencamera')}>
          <Text style={styles.buttonText}>Abrir Câmera</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.secondary]} onPress={pickImage}>
          <Text style={styles.buttonText}>Selecionar da Galeria</Text>
        </TouchableOpacity>
      </View>

      {image && (
        <>
          <Image source={{ uri: image.uri }} style={styles.preview} />
          <TouchableOpacity style={styles.uploadButton} onPress={uploadImage} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar para OCR</Text>}
          </TouchableOpacity>
        </>
      )}

      {result && (
        <Text style={styles.result}>{JSON.stringify(result, null, 2)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  text: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  button: {
    backgroundColor: '#00306D',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  secondary: { backgroundColor: '#0F7A4A' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  preview: { width: '100%', height: 300, borderRadius: 8, marginTop: 12 },
  uploadButton: { backgroundColor: '#00306D', padding: 12, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  result: { marginTop: 12, backgroundColor: '#f6f8fa', padding: 10, borderRadius: 6 },
});
