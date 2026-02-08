import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Dimensions,
    ScrollView,
} from 'react-native';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';

interface CookingStepsScreenProps {
    route: any;
    onNavigate: (screen: string) => void;
}

const { width } = Dimensions.get('window');

const CookingStepsScreen: React.FC<CookingStepsScreenProps> = ({ route, onNavigate }) => {
    const { recipe } = route.params;

    const [currentStep, setCurrentStep] = useState(0);
    const [activeTab, setActiveTab] = useState('Cooking');

    // Animation refs
    const characterPosition = useRef(new Animated.Value(0)).current;
    const stepTextOpacity = useRef(new Animated.Value(0)).current;

    const steps = recipe.steps || [];
    const totalSteps = steps.length;

    const isOddStep = (currentStep + 1) % 2 === 1;

    const characterImage = isOddStep
        ? require('../../assets/images/illustrations/character/normal Cooking Steps Character 1.png')
        : require('../../assets/images/illustrations/character/normal Cooking Steps Character 2.png');

    // 🎯 Target positions
    const CHAR_1_OFFSET = 7;
    const CHAR_2_OFFSET = 22;

    const CHARACTER_1_X = -width * 0.25 + CHAR_1_OFFSET; // 1/4 screen from left
    const CHARACTER_2_X = width * 0.25 - CHAR_2_OFFSET;  // 3/4 screen (relative to center)

    useEffect(() => {
        // Start off-screen
        characterPosition.setValue(isOddStep ? -width : width);

        // Animate to target position
        Animated.timing(characterPosition, {
            toValue: isOddStep ? CHARACTER_1_X : CHARACTER_2_X,
            duration: 1000,
            useNativeDriver: true,
        }).start();

        // Step text fade animation
        stepTextOpacity.setValue(0);
        Animated.timing(stepTextOpacity, {
            toValue: 1,
            duration: 600,
            delay: 300,
            useNativeDriver: true,
        }).start();
    }, [currentStep]);

    const handleNextStep = () => {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handlePreviousStep = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        } else {
            onNavigate('Recipes');
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <Text style={styles.stepNumber}>
                    Step {currentStep + 1} of {totalSteps}
                </Text>

                <View style={styles.contentWrapper}>
                    <Image
                        source={require('../../assets/images/illustrations/backgrounds/Background.jpg')}
                        style={styles.backgroundImage}
                    />

                    {/* Character */}
                    <Animated.Image
                        source={characterImage}
                        style={[
                            styles.character,
                            { transform: [{ translateX: characterPosition }] },
                        ]}
                    />

                    {/* Speech Bubble */}
                    <Animated.View
                        style={[
                            styles.stepTextContainer,
                            isOddStep ? styles.bubbleRight : styles.bubbleLeft,
                            { opacity: stepTextOpacity },
                        ]}
                    >
                        <View style={styles.speechBubble}>
                            <Text style={styles.stepDescription} numberOfLines={5}>
                                {steps[currentStep]}
                            </Text>
                            <View
                                style={[
                                    styles.bubbleTail,
                                    isOddStep ? styles.tailRight : styles.tailLeft,
                                ]}
                            />
                        </View>
                    </Animated.View>
                </View>

                {/* Navigation Buttons */}
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity
                        style={[buttonStyles.button, styles.buttonStyle]}
                        onPress={handlePreviousStep}
                    >
                        <Text style={buttonStyles.text}>Back</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            buttonStyles.button,
                            styles.buttonStyle,
                            currentStep === totalSteps - 1 && styles.nextButtonDisabled,
                        ]}
                        onPress={handleNextStep}
                        disabled={currentStep === totalSteps - 1}
                    >
                        <Text
                            style={[
                                buttonStyles.text,
                                currentStep === totalSteps - 1 && styles.nextButtonDisabledText,
                            ]}
                        >
                            Next
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <BottomNav
                activeTab={activeTab}
                onTabPress={setActiveTab}
                onNavigate={onNavigate}
            />
        </View>
    );
};

export default CookingStepsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        paddingBottom: spacing.lg,
        paddingHorizontal: spacing.md,
    },
    stepNumber: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.headings,
        textAlign: 'center',
        marginVertical: spacing.md,
        top: 20,
    },
    contentWrapper: {
        position: 'relative',
        width: 350,
        height: 600,
        alignSelf: 'center',
        top: 20,
        overflow: 'hidden',
        backgroundColor: colors.cardBackground,
        elevation: 4,
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    character: {
        position: 'absolute',
        top: 200,
        width: 365,
        height: 507,
        resizeMode: 'contain',
    },
    stepTextContainer: {
        position: 'absolute',
        top: spacing.xl,
        maxWidth: '55%',
    },
    bubbleRight: {
        right: spacing.lg,
    },
    bubbleLeft: {
        left: spacing.lg,
    },
    speechBubble: {
        top: 50,
        backgroundColor: 'rgba(255,255,255,0.97)',
        padding: spacing.md,
        borderRadius: 16,
        elevation: 4,
    },
    bubbleTail: {
        position: 'absolute',
        bottom: -12,
        width: 0,
        height: 0,
        borderTopWidth: 12,
        borderTopColor: 'rgba(255,255,255,0.97)',
        transform: [{ scaleX: -1 }],
    },
    tailRight: {
        borderLeftWidth: 12,
        borderLeftColor: 'transparent',
    },
    tailLeft: {
        left: 168,
        borderRightWidth: 12,
        borderRightColor: 'transparent',
    },
    stepDescription: {
        fontSize: 14,
        lineHeight: 22,
        color: colors.headings,
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.md,
        marginVertical: spacing.md,
        top: 20,
    },
    buttonStyle: {
        flexDirection: 'row',
        width: 150,
    },
    nextButtonDisabled: {
        opacity: 0.5,
    },
    nextButtonDisabledText: {
        color: colors.placeholdersAndMutedText,
    },
});
