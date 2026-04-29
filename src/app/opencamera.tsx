import {
    StyleSheet,
    Text,
    View,
    Alert,
    TouchableOpacity,
    Modal,
    Image,
    ActivityIndicator,
    Platform,
    ScrollView,
} from "react-native";
import { useEffect, useState, useRef } from 'react';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { FontAwesome } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';

type OcrResponse = {
    status: string;
    dados: Record<string, string>;
};

// API base URL: first tries Expo env var, then a local dev default.
// Update EXPO_PUBLIC_API_URL in your environment when running expo if needed.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.13:8000';

console.log('API_BASE_URL carregada pela tela da câmera:', API_BASE_URL);

export default function Opencamera() {
    const camRef = useRef<CameraView | null>(null);
    const [facing, setFacing] = useState<CameraType>('back');
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
    const [ocrData, setOcrData] = useState<Record<string, string> | null>(null);
    const [isProcessingOcr, setIsProcessingOcr] = useState(false);
    const [open, setOpen] = useState(false);

    const [hasPermission, requestPermission] = useCameraPermissions();
    const [mediaPermissionResponse, requestMediaPermission] = MediaLibrary.usePermissions({ writeOnly: true });

    // Dispara a solicitação de permissão (alerta do sistema) automaticamente ao abrir a tela
    useEffect(() => {
        if (hasPermission && !hasPermission.granted && hasPermission.canAskAgain) {
            requestPermission();
        }
    }, [hasPermission]);

    if (hasPermission === null) {
        return <View /> 
    }

    // Se o usuário negar a permissão no alerta, apenas renderizamos uma View vazia (ou você pode colocar um texto de aviso aqui)
    if (!hasPermission.granted) {
        return (
            <View style={styles.camera}>
                <Text style={{ textAlign: 'center', padding: 20 }}>
                    Permissão de câmera negada.
                </Text>
            </View>
        );
    }

    async function takePicture() {
        if (!camRef.current) return;
        
        const data = await camRef.current.takePictureAsync();
        setCapturedPhoto(data.uri);
        setOcrData(null);
        setOpen(true);
    }

    async function processOcr() {
        if (!capturedPhoto) return;

        setIsProcessingOcr(true);

        try {
            // Preprocess image on device (convert to JPEG, compress) to improve upload and OCR results
            let uploadUri = capturedPhoto;
            try {
                const manipResult = await ImageManipulator.manipulateAsync(
                    capturedPhoto,
                    [],
                    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
                );
                uploadUri = manipResult.uri;
                console.log('Processed image for upload:', uploadUri);
            } catch (manErr) {
                console.log('ImageManipulator failed, using original uri:', manErr);
            }

            const filename = uploadUri.split('/').pop() || `foto_${Date.now()}.jpg`;
            const match = /\.(\w+)$/.exec(filename);
            const ext = match ? match[1] : 'jpg';
            const mimeType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

            const formData = new FormData();
            // In React Native, append file as object with uri/name/type (do not set Content-Type header manually)
            formData.append('file', { uri: uploadUri, name: filename, type: mimeType } as any);

            console.log('Uploading to', `${API_BASE_URL}/ocr`, { filename, mimeType });

            const response = await fetch(`${API_BASE_URL}/ocr`, {
                method: 'POST',
                body: formData,
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`Falha no OCR (${response.status})`);
            }

            const result: OcrResponse = await response.json();
            setOcrData(result.dados ?? null);
        } catch (error) {
            console.log('Erro ao processar OCR:', error);
            Alert.alert(
                'Erro no OCR',
                'Não foi possível conectar ao backend ou processar a imagem. Verifique o EXPO_PUBLIC_API_URL e se a API está rodando.'
            );
        } finally {
            setIsProcessingOcr(false);
        }
    }

    async function savePicture() {
        if (!capturedPhoto) return;

        if (mediaPermissionResponse?.status !== 'granted') {
            const permission = await requestMediaPermission();
            if (permission.status !== 'granted') {
                Alert.alert('Aviso', 'Precisamos da permissão da galeria para salvar a foto!');
                return;
            }
        }

        try {
            await MediaLibrary.createAssetAsync(capturedPhoto);
            Alert.alert('Sucesso', 'Foto salva com sucesso na sua galeria!');
            setOpen(false);
        } catch (error) {
            console.log('Erro ao salvar na galeria:', error);
            Alert.alert('Erro', 'Não foi possível salvar a foto.');
        }
    }

    return (
        <View style={styles.camera}>
            <CameraView style={styles.camera} facing={facing} ref={camRef} />

            <View style={styles.container}>
                <TouchableOpacity style={styles.button} onPress={takePicture}>
                    <FontAwesome name="camera" color="#FFFF" size={24} />
                </TouchableOpacity>
            </View>

            {capturedPhoto && (
                <Modal animationType="slide" transparent={false} visible={open}>
                    <ScrollView contentContainerStyle={styles.modalContent} style={styles.modal}>
                        <TouchableOpacity style={{ alignSelf: 'flex-end' }} onPress={() => setOpen(false)}>
                            <FontAwesome name="window-close" color="#00306D" size={50} />
                        </TouchableOpacity>
                        
                        <Image style={styles.image} source={{ uri: capturedPhoto }} />

                        <TouchableOpacity
                            style={[styles.saveButton, styles.ocrButton]}
                            onPress={processOcr}
                            disabled={isProcessingOcr}
                        >
                            {isProcessingOcr ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.saveButtonText}>Extrair Dados (OCR)</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.saveButton} onPress={savePicture}>
                            <Text style={styles.saveButtonText}>Salvar na Galeria</Text>
                        </TouchableOpacity>

                        {ocrData && (
                            <View style={styles.resultContainer}>
                                <Text style={styles.resultTitle}>Dados extraidos</Text>
                                <ScrollView style={styles.resultScroll} contentContainerStyle={{paddingBottom:20}}>
                                    {Object.entries(ocrData).map(([chave, valor]) => (
                                        <Text style={styles.resultText} key={chave}>
                                            {chave}: {valor || '-'}
                                        </Text>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </ScrollView>
                </Modal>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: { 
        alignItems: 'center',
        padding: 10,
        marginBottom: 30, 
    },
    camera: {
        flex: 1,
        justifyContent: 'flex-end', 
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#00306D",
        borderRadius: 30, 
        height: 60,
        width: 60,
    },
    modal: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalContent: {
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: 20,
        paddingBottom: 40,
        gap: 20,
    },
    image: {
        width: '100%',
        height: undefined,
        aspectRatio: 4/3,
        maxHeight: 400,
        borderRadius: 10,
    },
    saveButton: {
        backgroundColor: "#00306D",
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 10,
        minWidth: 220,
        alignItems: 'center',
    },
    ocrButton: {
        backgroundColor: '#0F7A4A',
    },
    saveButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    resultContainer: {
        width: '100%',
        maxHeight: 300,
        backgroundColor: '#F2F6FC',
        borderRadius: 10,
        padding: 12,
    },
    resultTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#00306D',
        marginBottom: 8,
    },
    resultScroll: {
        width: '100%',
    },
    resultText: {
        fontSize: 14,
        color: '#222',
        marginBottom: 4,
    },
});