import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps } from "react-native"
import { useRouter , Href } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FontAwesome } from '@expo/vector-icons';
import React from "react";


type ButtonProps = TouchableOpacityProps & {
    icon: string,
    path: Href

}


export function Button({icon,path, ...rest}: ButtonProps) {
    const router = useRouter();
    return (
        <TouchableOpacity style={styles.container} activeOpacity={0.7} {...rest} onPress={() => router.push(path)} >
           <FontAwesome name="camera" size={20} color="white" />
        </TouchableOpacity>
    )
}

//label nome do arquivo

//ver como coloca um icon no botão

const styles = StyleSheet.create({
    container: {
        width: 75,
        height: 75,
        backgroundColor: "#00306D",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 40

    },
    icon:{
      //  fontSize: 16,
        color: "#FFFF"
    }
}
)