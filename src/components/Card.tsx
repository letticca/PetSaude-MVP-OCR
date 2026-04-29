import { StyleSheet, Text, View } from "react-native"


export function Card(){
    return (
        <View style={styles.card}>
            <Text>
                nome do arquivo recebido
            </Text>
        </View>
    )
    
}

//Queremos reaproveitar a estilização aqui 

const styles = StyleSheet.create({
    card:{
    height: 96,
    width: 380,
    borderRadius:10,
    fontSize: 16,
    backgroundColor: "#F4F6F8",
    alignItems: "center",
    justifyContent: "center"
    }
})