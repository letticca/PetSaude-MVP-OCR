import { StyleSheet, Text, View } from "react-native";
import {useEffect, useState} from 'react';
import { Camera , CameraView, CameraType, useCameraPermissions} from 'expo-camera';
import { SafeAreaView } from "react-native-safe-area-context";
// aqui vai ser aberta a camera que vai bater foto do documento
// apos apertar o botão fazer a chamada da api
export default function Opencamera() {
    const [hasPermission, setHasPermission] = useState(null);
    useEffect(()=>
    {
        (async ()=> {
            const {status} = await 

        }) ();

    }, []);
    return(
        //const []= useState(Camera.Constants.Type.back);
        
        // <View style={styles.containter}>
        //     <Text style = {styles.title}>
        //         Tela que vai abrir a camera do celular
        //     </Text>
        // </View>

        <SafeAreaView>
          <CameraView style={styles.camera} facing="back">

            </CameraView>
        </SafeAreaView>

        
    
    )
}


const styles = StyleSheet.create({
    containter: {
        flex:1, 
        width: "100%",
        justifyContent: "flex-start", 
        alignItems: "flex-start",
        marginTop: 30,
        padding: 20, 
        gap: 10
    },
    title:{
        fontSize: 24, 
        fontWeight:"bold"
       //justifyContent: "flex-start"
    },
    camera:{
        flex:1
    }
}
)