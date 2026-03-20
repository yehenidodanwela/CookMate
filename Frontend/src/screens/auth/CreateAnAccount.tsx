import React, { useEffect, useMemo, useState } from "react";
import { Alert, ImageBackground, StyleSheet, View } from "react-native";
import {Text} from 'react-native-paper';
import {colors} from '../../styles/colors';
import AppButton from '../../components/common/AppButton';
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getGoogleIdTokenFromAuthResponse,
  googleSignInBackend,
  signInToFirebaseWithGoogleIdToken,
  useGoogleAuth,
} from "../../services/googleAuthService";
import { saveToken } from "../../services/tokenStorage";



interface LoginProps{
    onNavigate:(screen:string)=>void;
}

const CreateAnAccount: React.FC<LoginProps>=({onNavigate})=>{
    const { request, response, promptAsync } = useGoogleAuth();
    const [isSigningIn, setIsSigningIn] = useState(false);

    const googleButtonDisabled = useMemo(() => {
      // request can be null while auth session initializes
      return !request || isSigningIn;
    }, [request, isSigningIn]);

    useEffect(() => {
      const run = async () => {
        if (!response) return;
        if (response.type !== "success") return;

        const googleIdToken = getGoogleIdTokenFromAuthResponse(response);
        if (!googleIdToken) {
          Alert.alert("Google Sign-In failed", "No Google ID token was returned.");
          return;
        }

        try {
          setIsSigningIn(true);
          const { userCredential, firebaseIdToken } = await signInToFirebaseWithGoogleIdToken(googleIdToken);

          // Create user profile on backend if missing
          await googleSignInBackend(firebaseIdToken);

          // Save token for protected routes
          await saveToken(firebaseIdToken);
          await AsyncStorage.setItem("uid", userCredential.user.uid);

          onNavigate?.("Home");
        } catch (e: any) {
          const msg =
            e?.response?.data?.message ||
            e?.message ||
            "Google sign-in failed. Please try again.";
          Alert.alert("Google Sign-In failed", msg);
        } finally {
          setIsSigningIn(false);
        }
      };

      run();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [response]);

    return(

        <View style={styles.container}>

            <ImageBackground  //So that we can place text on top ofo the image
                source={require('../../assets/images/illustrations/background_and_character/CreateAccount.png')}
                style={styles.img}
            >
                 <Text style={styles.text1}>Create an Account</Text>
            </ImageBackground>

           

            <AppButton 
            
                style={styles.button2}  //Styles the Button Container
                textStyle={{ color: 'black' }}  //Styles the Text Inside the Button
                image={require("../../assets/images/icons/Google.png")}
                title="Continue with Google"
                disabled={googleButtonDisabled}
                onPress={() => promptAsync()}
            />

            <AppButton style={styles.button}
                image={require("../../assets/images/icons/Email.png")}
                title=" Continue with Email"
                onPress={() => onNavigate?.('SignUp')}
            />


            <Text style={styles.text2}>Already have an account? 
                <Text style={styles.SignIn} onPress={()=> onNavigate?.('SignIn')}> Sign In</Text>
                
            </Text>

        </View>

    );
};

const styles=StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -30,
            backgroundColor: colors.background,
    },

    text1: {
        fontSize: 20,
        fontWeight: '700',
        marginTop: 460,
        alignSelf:'center',
        alignItems: 'center',
        marginRight:50,
        
    },

    text2: {
        fontSize: 14,
        fontWeight: '500',
        marginTop:50,
        color: colors.bodyText,

    },

    SignIn: {
        color: colors.bodyText,
        fontWeight: '700',

    },

    button:{
        width: '80%',
        alignItems: 'center',
        paddingHorizontal: 5,
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 15,
        
       
    },

    button2:{
        width: '80%',
        alignItems: 'center',
        paddingHorizontal: 5,
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 15,
        backgroundColor: '#dbd7d7',
        color: colors.headings,
    },
    

    img:{
        width: '90%',
        height: 550,
        justifyContent: 'flex-start',
        alignItems: 'center',
        alignSelf: 'center',  
        marginLeft: 60,
        marginTop:'10%'
    
      
    },
});

export default CreateAnAccount;