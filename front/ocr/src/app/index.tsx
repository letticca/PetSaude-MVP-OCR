
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StyleSheet, Text, View } from "react-native";
import {Link} from "expo-router";

export default function Index() {
    
//    const router = useRouter();
    return(

        //  <SafeAreaView>
                    
        //         </SafeAreaView>
        //view pai
      //  
        <View style = {styles.containter}>
            
        <Text style = {styles.title}>Recentes</Text>

        <View style = {styles.form}> 

            {/* cards ilustrativos */}

            <Card></Card>
            <Card></Card>
            <Card></Card>

            
        </View>
        <View style={styles.buttonContainer}>
            <Button 
                icon="camera" 
                path="/opencamera" 
                />


        </View>
        </View>
 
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
    form: {
        gap:12
    },
    buttonContainer: {
        width: 380,
        height: 96,
        //flex:1,
        flexDirection:"row",
        justifyContent:"center",
        alignItems: "center",
        padding: 20,  
        //marginBottom:60, //distancia da margem do fundo
        gap: 200, 
        backgroundColor: "gray",
        top: "35%" // a distancia desse container do topo
    }
})