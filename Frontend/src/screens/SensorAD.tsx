import React,{useState} from 'react';
import {ScrollView,View, StyleSheet, Image,TouchableOpacity, Modal} from 'react-native';
import {Text} from 'react-native-paper';
import {colors} from '../styles/colors';
import AppButton from '../components/common/AppButton';
import {typography} from '../themes';



interface AdProps{
    onNavigate:(screen:string)=>void;
}

const SensorAD: React.FC<AdProps>=({onNavigate})=>{

    const [showBuyDetails, setShowBuyDetails] = useState(false);

    return(

        <ScrollView style={styles.container}>

            {/*Close icon*/}
            <TouchableOpacity
                style={styles.closeButton}
                onPress={() => onNavigate('Home')}>
    
                <Text style={styles.closeIcon}>{'×'}</Text>
            </TouchableOpacity>


            {/*Image*/}
            <Image
                source={require('./../assets/images/illustrations/background_and_character/Logo.png')}
                style={styles.logo}
                resizeMode="contain"
            />


            {/*Ttitle*/}
            <Text style={[styles.title, typography.h3]}>
                Transform Your Kitchen with{'\n'} 
                CookMate Smart Sensor!
            </Text>


            {/*Description*/}
            <Text style={[styles.description, typography.body]}>
                Meet out smart temperature sensor; a small device that attaches to your stove or coking pot. It helps you cook safely and perfectly everytime by tracking the heat, alerting you when the temperature is too high or too low, and remonding you if the stove is left on.
            </Text>


            {/*Feature Cards*/}
           <View style={styles.featuresContainer}>
                <View style={styles.featureBox}>
                    <Text style={styles.featureText}>Real-Time Heat{'\n'}Tracking</Text>
                </View>

                <View style={styles.featureBox}>
                    <Text style={styles.featureText}>Overheat Alerts</Text>
                </View>

                <View style={styles.featureBox}>
                    <Text style={styles.featureText}>Low-Heat{'\n'}Detection</Text>
                </View>

                <View style={styles.featureBox}>
                    <Text style={styles.featureText}>Safety Reminders</Text>
                </View>
            </View>

            {/*Button*/}
            <AppButton style={styles.button}
                title="Buy Now"
                onPress={() => setShowBuyDetails(true)}
            />

            {/*Connect device */}
            <Text style={styles.helperText}>
            Already have a device? {""} 
                <TouchableOpacity
                    onPress={() => onNavigate?.('connectionScreen')}
                >
                <Text style={styles.link}>Connect it</Text>
                </TouchableOpacity>
            </Text>

        
        {/* Buy IOT Layer*/}

        {/*React Native component that shows content on top of the current screen.*/}
        <Modal
            visible={showBuyDetails}
            transparent={true} //makes the modal background transparent.
            animationType="fade"
            onRequestClose={() => setShowBuyDetails(false)}
            >
        
            {/*dark faded layer over the page.*/}

            {/*To go back to IOT screen when the bg is touched*/}
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setShowBuyDetails(false)}
            >  

                {/*Pop up layer*/}

                {/*SHould include...if not it's gnna take us back to IOT 
                screen even when we touch the popup layer*/}
                
                <TouchableOpacity activeOpacity={1} onPress={() => {}}>
                    <View style={styles.buyPopup}>
                   

                        <Text style={[styles.buyTitle]}>Get Your CookMate Smart Sensor!</Text>

                        <View style={styles.imageRow}>
                            <Text style={styles.arrow}>{'‹'}</Text>

                            <Image
                            source={require('./../assets/images/illustrations/background_and_character/CreateAccount.png')}
                            style={styles.productImage}
                            resizeMode="cover"
                            />

                            <Text style={styles.arrow}>{'›'}</Text>
                        </View>
                        <View style={styles.Info}>
                            <Text style={styles.infoText}>
                                Make your cooking safer and smarter with real-time temperature tracking,
                                overheat alerts, and stove safety reminders.{''}
                            </Text>

                            <Text style={styles.priceText}>Price: Rs. 8,000{''}</Text>

                    
                                <Text style={styles.contactText}>                
                                    To purchase the device, contact us directly: {''}
                                </Text>
                                
                                <Text style={styles.contactText}>
                                    Call: +94 XX XXX XXXX{'\n'}
                                    Email: cookmate.lk@gmail.com{'\n'}
                                    Website: cookmate.lk
                                </Text>
                        
                        </View>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
                
            
            </Modal>
        
        </ScrollView>
    );
};

const styles=StyleSheet.create({
    container: {
        marginTop: 7,
        flex: 1,
        paddingTop: 12,
        backgroundColor: '#F9F7F2',
        paddingHorizontal: 24,
       
    },

    logo:{
        marginTop: 15,
        width: 150,
        height: 150,
        alignSelf: 'center',  
        marginBottom: -50,
        marginTop: 10
        
    },

    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: -10,
    },

    closeIcon:{
        marginTop: 7,
        fontSize: 34,
        color: '#000',
         
    },

    title: {
        justifyContent: 'center',
        textAlign: 'center',
        marginTop: '17%',
        lineHeight: 25,  //controls the space between lines of text.
    },

    description: {
        marginHorizontal: 8,
        marginBottom: 28,
        color: colors.bodyText,
        justifyContent: 'center',
        textAlign: 'center', //centers each line
        marginTop: '5%',
        width: '85%',
        alignSelf: 'center', //centers the whole text box
        lineHeight: 22
    },

    featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginBottom: 70, 
    
  },

  featureBox: {
    width: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3F3F3',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 2},
    elevation: 6,
  },

  featureText: {
    fontSize: 14,
    color: colors.bodyText,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
  },


    

    button:{
        width: '60%',
        alignItems: 'center',
        paddingHorizontal: 5,
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 5,
        marginTop: -20,
        
       
    },

    helperText: {
    textAlign: 'center',
    color: '#444',
    marginTop: 12,
    fontSize: 15,
    fontWeight: '500',
    },
    
    link: {
    color: '#FF7A00',
    textDecorationLine: 'underline',
    fontSize: 16,
    fontWeight: '400',
    },

    //Buy IOT styling

//dark faded layer over the page. 
modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0, 0, 0, 0.35)',
  justifyContent: 'flex-end', //makes the popup go to the bottom of the screen.
 

},

//Pop up card styling
buyPopup: {
  backgroundColor: '#FFFDF9',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  paddingTop: 18,
  paddingHorizontal: 22,
  paddingBottom: 30,
  minHeight: '62%',
  alignItems:'center',
  width: '100%'
  
},


buyTitle: {
  textAlign: 'center',
  fontSize: 18,
  fontWeight: '700',
  color: '#2E2E2E',
  marginBottom: 22,
},

imageRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 20,
},

arrow: {
  fontSize: 28,
  color: '#111',
  width: 24,
  textAlign: 'center',
},

productImage: {
  width: 220,
  height: 220,
  borderRadius: 8,
},

priceText: {
  textAlign: 'center',
  fontSize: 16,
  fontWeight: '700',
  color: '#444',
  marginBottom: 18,
},

Info: {
  alignSelf: 'center',
  width: '90%',
  alignItems:'center',
  
},
infoText: {
  textAlign: 'center',
  fontSize: 16,
  color: colors.bodyText,
  marginBottom: 14,
  lineHeight: 18,
},

contactText: {
  textAlign: 'center',
  fontSize: 16,
  color: colors.bodyText,
  lineHeight: 22,
  marginBottom: 18
},




    
});

export default SensorAD;