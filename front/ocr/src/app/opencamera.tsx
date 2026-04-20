import { StyleSheet, Text, View, Alert, TouchableOpacity, } from "react-native";
import {useEffect, useState, useRef} from 'react';
import { Camera , CameraView, CameraType, useCameraPermissions} from 'expo-camera';
import { FontAwesome } from '@expo/vector-icons';



export default function Opencamera() {
    const camRef = useRef<CameraView | null>(null);
    const [hasPermission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef(null);
    const [facing, setFacing] = useState<CameraType>('back');
    const [photo, setPhoto] = useState(null);

  

    if(hasPermission===null){
        return <View><Text> </Text></View>
    }

    if(!hasPermission.granted){
        return (
        <View></View>
            )
        }



    async function takePicture() {
        if (!camRef.current) {
            return;
        }
        const data = await camRef.current.takePictureAsync();
        console.log(data);
    }
    return(
        <View style={styles.camera}>
            <CameraView style={styles.camera} facing={facing} ref={camRef}> 
            </CameraView>
            <View style= {styles.containter}>
                    <TouchableOpacity style= {styles.button} onPress={takePicture}>
                        <FontAwesome name ="camera" color="#FFFF" > </FontAwesome>
                    </TouchableOpacity>
            </View>
        </View>
    )
}


const styles = StyleSheet.create({
    containter:{
        alignItems: 'center',
        padding: 10

    },
       camera:{
        flex:1,
        justifyContent: 'center',
        
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#00306D",
        borderRadius: 20,
        height: 50,
        width: "80%",
        marginBottom: 30
    }
});