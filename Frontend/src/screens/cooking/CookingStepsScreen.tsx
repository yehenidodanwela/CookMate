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
    Modal,
    TextInput,
} from 'react-native';
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';
import { uiSounds } from '../../services/audio/uiSounds';
import { voiceService } from '../../services/voice';
import { submitRecipeFeedback } from '../../services/api';

interface CookingStepsScreenProps {
    route: any;
    onNavigate: (screen: string) => void;
}

const { width } = Dimensions.get('window');

const CookingStepsScreen: React.FC<CookingStepsScreenProps> = ({ route, onNavigate }) => {
    const { recipe } = route.params;
    const backScreen = route.params?.backScreen ?? 'Recipes';

    const [currentStep, setCurrentStep] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [activeTab, setActiveTab] = useState('Cooking');
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedbackComment, setFeedbackComment] = useState('');
    const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

    // Animation refs
    const characterPosition = useRef(new Animated.Value(0)).current;
    const stepTextOpacity = useRef(new Animated.Value(0)).current;
    const finalCharacterOpacity = useRef(new Animated.Value(0)).current;

    const steps = recipe.steps || [];
    const totalSteps = steps.length;

    const isOddStep = (currentStep + 1) % 2 === 1;

    const characterImage = isOddStep
        ? require('../../assets/images/illustrations/character/normal_Cooking_Steps_Character_1.png')
        : require('../../assets/images/illustrations/character/normal_Cooking_Steps_Character_2.png');

    const finalCharacterImage = require('../../assets/images/illustrations/character/Final_Cooking_Step_Character.png');

    // Target positions
    const CHAR_1_OFFSET = 26;
    const CHAR_2_OFFSET = 10;

    const CHARACTER_1_X = -width * 0.25 + CHAR_1_OFFSET; // 1/4 screen from left
    const CHARACTER_2_X = width * 0.25 - CHAR_2_OFFSET;  // 3/4 screen (relative to center)
    const CHARACTER_CENTER_X = 0; // Center position for final screen

    useEffect(() => {
        // For final completion screen, character appears centered without animation
        if (isCompleted) {
            characterPosition.setValue(CHARACTER_CENTER_X);
            // Fade in the final character
            finalCharacterOpacity.setValue(0);
            Animated.timing(finalCharacterOpacity, {
                toValue: 1,
                duration: 600,
                delay: 300,
                useNativeDriver: true,
            }).start();
        } else {
            // For regular steps, animate from off-screen
            characterPosition.setValue(isOddStep ? -width : width);
            finalCharacterOpacity.setValue(1); // Keep final character opacity at 1 for regular steps

            Animated.timing(characterPosition, {
                toValue: isOddStep ? CHARACTER_1_X : CHARACTER_2_X,
                duration: 1000,
                useNativeDriver: true,
            }).start();
        }

        // Step text fade animation
        stepTextOpacity.setValue(0);
        Animated.timing(stepTextOpacity, {
            toValue: 1,
            duration: 600,
            delay: 300,
            useNativeDriver: true,
        }).start();
    }, [currentStep, isCompleted]);

    useEffect(() => {
        let cancelled = false;

        void (async () => {
            await voiceService.stop();
            if (cancelled) {
                return;
            }

            if (isCompleted) {
                await voiceService.speakCookingCompletion();
                return;
            }

            const currentStepText = `${steps[currentStep] ?? ''}`.trim();
            if (!currentStepText) {
                return;
            }

            await voiceService.speakCookingStep(currentStepText);
        })();

        return () => {
            cancelled = true;
            void voiceService.stop();
        };
    }, [currentStep, isCompleted, steps, totalSteps]);

    const handleNextStep = () => {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            // On last step, mark as completed
            setIsCompleted(true);
        }
    };

    const handlePreviousStep = () => {
        if (isCompleted) {
            setIsCompleted(false);
        } else if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        } else {
            onNavigate(backScreen);
        }
    };

    const handleBackPress = async () => {
        await uiSounds.playButtonClick();
        handlePreviousStep();
    };

    const handleNextPress = async () => {
        await uiSounds.playButtonClick();
        handleNextStep();
    };

    const handleDonePress = async () => {
        await uiSounds.playButtonClick();
        setShowFeedbackModal(true);
    };

    const handleSubmitFeedback = async () => {
        if (rating < 1 || isSubmittingFeedback) {
            return;
        }

        setIsSubmittingFeedback(true);
        await uiSounds.playButtonClick();

        await submitRecipeFeedback({
            recipeId: recipe.id,
            rating,
            comment: feedbackComment.trim(),
        });

        setIsSubmittingFeedback(false);
        setShowFeedbackModal(false);
        onNavigate('Home');
    };

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                nestedScrollEnabled
            >
                {isCompleted ? (
                    // Final Completion Screen
                    <>
                        <Text style={styles.stepNumber}>Your Dish Is Ready!</Text>

                        <View style={styles.contentWrapper}>
                            <Image
                                source={require('../../assets/images/illustrations/backgrounds/Final_cooking_step_background.png')}
                                style={styles.backgroundImage}
                            />

                            {/* Character */}
                            <Animated.Image
                                source={finalCharacterImage}
                                style={[
                                    styles.character,
                                    { 
                                        transform: [{ translateX: characterPosition }],
                                        opacity: finalCharacterOpacity,
                                    },
                                ]}
                            />

                            {/* Speech Bubble - Completion Message */}
                            <Animated.View
                                style={[
                                    styles.finalStepTextContainer,
                                    { opacity: stepTextOpacity },
                                ]}
                            >
                                <View style={[styles.speechBubble, styles.finalSpeechBubble]}>
                                    <Text style={[styles.stepDescription, styles.finalStepDescription]}>
                                        Mission complete, Master Chef! You've cooked your way to perfection - time to enjoy your creation.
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

                        {/* Final Buttons */}
                        <View style={styles.buttonsContainer}>
                            <TouchableOpacity
                                style={[buttonStyles.button, styles.buttonStyle]}
                                onPress={handleBackPress}
                            >
                                <Text style={buttonStyles.text}>Back</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[buttonStyles.button, styles.buttonStyle]}
                                onPress={handleDonePress}
                            >
                                <Text style={buttonStyles.text}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    // Regular Step Screen
                    <>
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
                                <View style={[styles.speechBubble, styles.regularSpeechBubble]}>
                                    <ScrollView
                                        style={styles.bubbleTextScroll}
                                        contentContainerStyle={styles.bubbleTextContent}
                                        showsVerticalScrollIndicator
                                        nestedScrollEnabled
                                        persistentScrollbar
                                    >
                                        <Text style={styles.stepDescription}>
                                            {steps[currentStep]}
                                        </Text>
                                    </ScrollView>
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
                                onPress={handleBackPress}
                            >
                                <Text style={buttonStyles.text}>Back</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    buttonStyles.button,
                                    styles.buttonStyle,
                                ]}
                                onPress={handleNextPress}
                            >
                                <Text style={buttonStyles.text}>
                                    Next
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </ScrollView>

            <BottomNav
                activeTab={activeTab}
                onTabPress={setActiveTab}
                onNavigate={onNavigate}
                requireExitConfirmation
                exitConfirmationTitle="Are you sure you want to go?"
                exitConfirmationMessage="Once you leave this flow, you may need to start your cooking session again."
                exitConfirmationButtonText="Continue"
            />

            <Modal
                visible={showFeedbackModal}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    // Keep modal open until feedback is submitted.
                }}
            >
                <View style={styles.feedbackOverlay}>
                    <View style={styles.feedbackCard}>
                        <Text style={styles.feedbackTitle}>How was your cooking experience today?</Text>
                        <Text style={styles.feedbackSubtitle}>
                            Your feedback helps us improve future recipes and features.
                        </Text>

                        <View style={styles.ratingRow}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <TouchableOpacity
                                    key={star}
                                    onPress={() => setRating(star)}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Rate ${star} star${star > 1 ? 's' : ''}`}
                                >
                                    <MaterialIcon
                                        name={rating >= star ? 'star' : 'star-outline'}
                                        size={36}
                                        color={colors.primary}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            value={feedbackComment}
                            onChangeText={setFeedbackComment}
                            placeholder="Tell us how we can improve..."
                            placeholderTextColor={colors.placeholdersAndMutedText}
                            multiline
                            style={styles.feedbackInput}
                        />

                        <TouchableOpacity
                            style={[
                                buttonStyles.button,
                                styles.feedbackDoneButton,
                                rating < 1 && styles.feedbackDoneButtonDisabled,
                            ]}
                            onPress={handleSubmitFeedback}
                            disabled={rating < 1 || isSubmittingFeedback}
                        >
                            <Text style={buttonStyles.text}>{isSubmittingFeedback ? 'Saving...' : 'Done'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
        paddingTop: spacing.sm,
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
        height: 575,
        alignSelf: 'center',
        top: 16,
        backgroundColor: colors.cardBackground,
        elevation: 4,
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    character: {
        position: 'absolute',
        top: 170,
        width: 330,
        height: 460,
        resizeMode: 'contain',
    },
    stepTextContainer: {
        position: 'absolute',
        top: spacing.lg,
        maxWidth: '92%',
    },
    bubbleRight: {
        right: spacing.lg,
    },
    bubbleLeft: {
        left: spacing.lg,
    },
    bubbleCenter: {
        left: spacing.lg,
        right: spacing.lg,
        alignSelf: 'center',
    },
    finalStepTextContainer: {
        position: 'absolute',
        top: spacing.lg,
        left: spacing.md,
        right: spacing.md,
    },
    speechBubble: {
        top: 20,
        backgroundColor: 'rgba(255,255,255,0.97)',
        padding: spacing.lg,
        borderRadius: 16,
        elevation: 4,
        alignSelf: 'stretch',
        minHeight: 72,
    },
    regularSpeechBubble: {
        top: 8,
        maxHeight: 320,
    },
    finalSpeechBubble: {
        top: 0,
        minHeight: 96,
    },
    bubbleTextScroll: {
        maxHeight: 250,
    },
    bubbleTextContent: {
        paddingBottom: spacing.xs,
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
        right: 10,
    },
    tailLeft: {
        left: 10,
        borderRightWidth: 12,
        borderRightColor: 'transparent',
    },
    stepDescription: {
        fontFamily: 'Poppins',
        fontSize: 18,
        lineHeight: 28,
        color: colors.headings,
        flexWrap: 'wrap',
        flexShrink: 1,
    },
    finalStepDescription: {
        textAlign: 'center',
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.md,
        marginVertical: spacing.md,
        top: 16,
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
    feedbackOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
    },
    feedbackCard: {
        width: '100%',
        maxWidth: 340,
        minHeight: 460,
        backgroundColor: colors.appBackground,
        borderRadius: 22,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    feedbackTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.headings,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    feedbackSubtitle: {
        fontSize: 14,
        color: colors.bodyText,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: spacing.lg,
    },
    ratingRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    feedbackInput: {
        width: '100%',
        minHeight: 116,
        maxHeight: 150,
        borderWidth: 1,
        borderColor: colors.secondaryBoarders,
        borderRadius: 20,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        textAlignVertical: 'top',
        fontSize: 14,
        color: colors.headings,
        marginBottom: spacing.lg,
        backgroundColor: colors.white,
    },
    feedbackDoneButton: {
        width: 180,
        alignSelf: 'center',
    },
    feedbackDoneButtonDisabled: {
        opacity: 0.5,
    },
});
