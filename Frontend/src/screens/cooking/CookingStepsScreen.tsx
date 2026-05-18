    // Non-stop TTS for timer exceeded alerts
    useEffect(() => {
        if (timerState !== 'exceeded' || isCompleted) return;
        let ttsInterval: NodeJS.Timeout | null = null;
        let lastAlert = '';

        const speakAlert = () => {
            let alertMsg = '';
            if (timeExceeded >= 15 && timeExceeded < 30) {
                alertMsg = "Hey! Your time is up! Please stop the timer, don't overcook it!";
            } else if (timeExceeded >= 30 && timeExceeded < 60) {
                alertMsg = "Warning! It's starting to burn, stop immediately!";
            } else if (timeExceeded >= 60) {
                alertMsg = "STOP THE TIMER NOW!! NON STOP WARNING!!";
            }
            if (alertMsg && alertMsg !== lastAlert) {
                lastAlert = alertMsg;
                voiceService.speakMascotLine(alertMsg);
            } else if (alertMsg) {
                // Repeat the same alert if still in the same range
                voiceService.speakMascotLine(alertMsg);
            }
        };

        // Speak immediately, then every 4 seconds
        speakAlert();
        ttsInterval = setInterval(speakAlert, 4000);

        return () => {
            if (ttsInterval) clearInterval(ttsInterval);
        };
    }, [timerState, timeExceeded, isCompleted]);
import React, { useState, useEffect, useRef, useMemo } from 'react';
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
    BackHandler,
    AppState,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';
import { uiSounds } from '../../services/audio/uiSounds';
import { voiceService } from '../../services/voice';
import { backgroundMusic } from '../../services/audio/backgroundMusic';
import { endBackgroundMusic } from '../../services/audio/endBackgroundMusic';
import { addReview } from '../../services/reviewService';
import { auth } from '../../services/firebase';

interface CookingStepsScreenProps {
    route: any;
    onNavigate: (screen: string) => void;
    onAddFavorite?: (recipe: any) => void;
    favoriteRecipes?: any[];
}

const { width } = Dimensions.get('window');

const CookingStepsScreen: React.FC<CookingStepsScreenProps> = ({ route, onNavigate, onAddFavorite, favoriteRecipes }) => {
    const { recipe } = route.params;
    const [isCompleted, setIsCompleted] = useState(false);
<<<<<<< HEAD
    const checkIsFavorite = (favList: any[], rec: any) => {
        if (!rec) return false;
        const id = rec.id || rec.title;
        return !!favList?.some((fav) => (fav.id || fav.title) === id);
    };

    const [isFavorite, setIsFavorite] = useState(() => checkIsFavorite(favoriteRecipes || [], recipe));
=======
    const [isFavorite, setIsFavorite] = useState(() => !!favoriteRecipes?.some((fav) => (fav.id || fav.title) === (recipe.id || recipe.title)));
>>>>>>> main
    // Ref to track if user navigated back before end background music starts (global for this screen)
    const cancelledRef = useRef(false);

    // Track if recipe was favorite at the moment cooking completed
    const favoriteAtCompletion = useRef(false);

    useEffect(() => {
        if (!isCompleted) {
<<<<<<< HEAD
            setIsFavorite(checkIsFavorite(favoriteRecipes || [], recipe));
=======
            setIsFavorite(!!favoriteRecipes?.some((fav) => (fav.id || fav.title) === (recipe.id || recipe.title)));
>>>>>>> main
        }
    }, [favoriteRecipes, recipe, isCompleted]);

    useEffect(() => {
        if (isCompleted) {
<<<<<<< HEAD
            favoriteAtCompletion.current = checkIsFavorite(favoriteRecipes || [], recipe);
=======
            favoriteAtCompletion.current = !!favoriteRecipes?.some((fav) => (fav.id || fav.title) === (recipe.id || recipe.title));
>>>>>>> main
            setIsFavorite(favoriteAtCompletion.current);
        }
    }, [isCompleted]);

    const [currentStep, setCurrentStep] = useState(0);
    // No auto-add to favorites at session end. User must click heart to add.
    // Expose for global access (e.g., BottomNav)
    (globalThis as any).__COOKING_CANCEL_REF = cancelledRef;
    const backScreen = route.params?.backScreen ?? 'Recipes';

    const [activeTab, setActiveTab] = useState('Cooking');
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedbackComment, setFeedbackComment] = useState('');
    const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
    const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Timer state
    const [timerState, setTimerState] = useState<'idle' | 'running' | 'exceeded' | 'stopped'>('idle');
    const [totalTimerSeconds, setTotalTimerSeconds] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [timeExceeded, setTimeExceeded] = useState(0);
    const [showBackConfirmModal, setShowBackConfirmModal] = useState(false);

    // TTS alert refs for timer progress
    const halfwayAlertSpoken = useRef(false);
    const almostDoneAlertSpoken = useRef(false);

    // IoT simulation state
    const [isIotConnected, setIsIotConnected] = useState(false);
    const [isOverheating, setIsOverheating] = useState(false);
    const overheatTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const loadIotState = async () => {
            const connected = await AsyncStorage.getItem('isIotConnected');
            setIsIotConnected(connected === 'true');
        };
        loadIotState();
    }, []);

    const steps = useMemo(() => (recipe.steps || []).map((s: any) => typeof s === 'string' ? s : (s.instruction || '')), [recipe.steps]);
    const totalSteps = steps.length;

    useEffect(() => {
        if (!isIotConnected || isCompleted) {
            if (overheatTimeoutRef.current) clearTimeout(overheatTimeoutRef.current);
            setIsOverheating(false);
            return;
        }

        // Reset overheat on new step
        setIsOverheating(false);
        if (overheatTimeoutRef.current) clearTimeout(overheatTimeoutRef.current);

        const stepText = steps[currentStep] || '';
        const lowerText = stepText.toLowerCase();

        // Check if the step involves the oven (we only track pot temperature)
        const isOvenStep = lowerText.includes('oven') || lowerText.includes('bake') || lowerText.includes('roast');
        
        // Check for stove/pot actions and explicit temperature values
        const hasPotKeyword = lowerText.includes('boil') || lowerText.includes('simmer') || lowerText.includes('fry') || 
                              lowerText.includes('heat') || lowerText.includes('pan') || lowerText.includes('pot') || 
                              lowerText.includes('skillet');
                              
        const hasTemperature = lowerText.match(/\d+\s*(?:°|c|f|degree|degrees|celsius|fahrenheit)/i) !== null;

        // Only simulate overheat if it has a pot keyword, HAS a temperature, and is NOT an oven step
        if (isOvenStep || !hasPotKeyword || !hasTemperature) {
            return; 
        }

        // Simulate an overheat exactly 10 seconds into the step 
        // to forcefully demonstrate the temp alert screen feature.
        const delay = 10000; // 10 seconds
        overheatTimeoutRef.current = setTimeout(() => {
            setIsOverheating(true);
        }, delay);

        return () => {
            if (overheatTimeoutRef.current) clearTimeout(overheatTimeoutRef.current);
        };
    }, [currentStep, isIotConnected, isCompleted, steps]);

    // TTS for timer alerts at 50% and 90%
    useEffect(() => {
        if (timerState !== 'running' && timerState !== 'stopped') return;
        if (totalTimerSeconds < 4) return;
        if (isCompleted) return;

        const percentElapsed = (totalTimerSeconds - timeRemaining) / totalTimerSeconds;

        // 50% alert
        if (percentElapsed >= 0.5 && !halfwayAlertSpoken.current) {
            halfwayAlertSpoken.current = true;
            voiceService.speakMascotLine("You're halfway through cooking!");
        }
        // 90% alert
        if (percentElapsed >= 0.9 && !almostDoneAlertSpoken.current) {
            almostDoneAlertSpoken.current = true;
            voiceService.speakMascotLine("Almost done, check your dish!");
        }
    }, [timerState, totalTimerSeconds, timeRemaining, isCompleted]);

    // Reset TTS alert flags when step or timer resets
    useEffect(() => {
        halfwayAlertSpoken.current = false;
        almostDoneAlertSpoken.current = false;
    }, [currentStep, totalTimerSeconds, isCompleted]);

    const handleManagedIt = () => {
        setIsOverheating(false);
        if (overheatTimeoutRef.current) clearTimeout(overheatTimeoutRef.current);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const extractTimeInSeconds = (text: string) => {
        const regex = /(\d+)\s*(min|minute|minutes|sec|secs|second|seconds)/gi;
        let totalSeconds = 0;
        let match;
        while ((match = regex.exec(text)) !== null) {
            const amount = parseInt(match[1], 10);
            const unit = match[2].toLowerCase();
            if (unit.startsWith('min')) totalSeconds += amount * 60;
            if (unit.startsWith('sec')) totalSeconds += amount;
        }
        return totalSeconds;
    };

    // Animation refs
    const characterPosition = useRef(new Animated.Value(0)).current;
    const stepTextOpacity = useRef(new Animated.Value(0)).current;
    const finalCharacterOpacity = useRef(new Animated.Value(0)).current;

    const appState = useRef(AppState.currentState);
    const lastBackgroundTime = useRef<number | null>(null);

    useEffect(() => {
        const text = steps[currentStep] || '';
        const seconds = extractTimeInSeconds(text);
        if (seconds > 0) {
            setTotalTimerSeconds(seconds);
            setTimeRemaining(seconds);
            setTimeExceeded(0);
            setTimerState('idle');
        } else {
            setTotalTimerSeconds(0);
            setTimerState('idle');
            setTimeExceeded(0);
            setTimeRemaining(0);
        }
    }, [currentStep, steps]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (timerState === 'running') {
            interval = setInterval(() => {
                setTimeRemaining((prev) => {
                    if (prev > 1) return prev - 1;
                    setTimerState('exceeded');
                    return 0;
                });
            }, 1000);
        } else if (timerState === 'exceeded') {
            interval = setInterval(() => {
                setTimeExceeded((prev) => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timerState]);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                if (lastBackgroundTime.current && (timerState === 'running' || timerState === 'exceeded')) {
                    const now = Date.now();
                    const secondsPassed = Math.floor((now - lastBackgroundTime.current) / 1000);
                    
                    if (secondsPassed > 0) {
                        if (timerState === 'running') {
                            setTimeRemaining(prev => {
                                const newRemaining = prev - secondsPassed;
                                if (newRemaining <= 0) {
                                    setTimerState('exceeded');
                                    setTimeExceeded(Math.abs(newRemaining));
                                    return 0;
                                }
                                return newRemaining;
                            });
                        } else if (timerState === 'exceeded') {
                            setTimeExceeded(prev => prev + secondsPassed);
                        }
                    }
                }
                lastBackgroundTime.current = null;
            } else if (nextAppState.match(/inactive|background/)) {
                lastBackgroundTime.current = Date.now();
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [timerState]);

    useEffect(() => {
        const backAction = () => {
            if (timerState === 'running' || timerState === 'exceeded') {
                setTimerState('stopped');
                setShowBackConfirmModal(true);
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        return () => backHandler.remove();
    }, [timerState]);

    const isOddStep = (currentStep + 1) % 2 === 1;

    let characterImage = isOddStep
        ? require('../../assets/images/illustrations/character/normal_Cooking_Steps_Character_1.png')
        : require('../../assets/images/illustrations/character/normal_Cooking_Steps_Character_2.png');

    if (timerState === 'exceeded') {
        if (timeExceeded >= 3 && timeExceeded < 7) {
            characterImage = require('../../assets/images/illustrations/character/TimerWarning1.png');
        } else if (timeExceeded >= 7 && timeExceeded < 12) {
            characterImage = require('../../assets/images/illustrations/character/TimerWarning2.png');
        } else if (timeExceeded >= 12) {
            characterImage = require('../../assets/images/illustrations/character/TimerWarning3.png');
        }
    }

    let bubbleText = steps[currentStep];

    if (isOverheating) {
        characterImage = require('../../assets/images/illustrations/character/OverHeatCharacter.png');
        bubbleText = "Warning! The sensor detects excessive heat in the pot. Please lower the heat!";
    } else if (timerState === 'exceeded') {
        if (timeExceeded >= 1 && timeExceeded < 7) {
            bubbleText = "Time’s up! Stop the timer!";
        } else if (timeExceeded >= 7 && timeExceeded < 15) {
            bubbleText = "Warning! Warning! It's starting to burn! Warning! Warning! It's starting to burn!";
        } else if (timeExceeded >= 15) {
            bubbleText = "STOP THE TIMER NOW! STOP THE TIMER NOW! STOP THE TIMER NOW! STOP THE TIMER NOW!";
        }
    } else if (timerState === 'running' || timerState === 'stopped') {
        if (totalTimerSeconds > 0) {
            const percentElapsed = (totalTimerSeconds - timeRemaining) / totalTimerSeconds;
            // Only show message if there's actually a decent amount of time to countdown
            if (totalTimerSeconds >= 4) {
                if (percentElapsed >= 0.90) {
                    bubbleText = "Your dish is almost done, Take a quick look!";
                } else if (percentElapsed >= 0.50) {
                    bubbleText = "Nice! You're halfway through!";
                }
            }
        }
    }

    const lastSpokenBubbleRef = useRef<string>('');

    // Reset reference logic when step changes
    useEffect(() => {
        const stepText = steps[currentStep] || '';
        lastSpokenBubbleRef.current = stepText;
    }, [currentStep, steps]);

    // Track dynamic changes in bubbleText over time
    useEffect(() => {
        const stepText = steps[currentStep] || '';
        if (
            bubbleText &&
            bubbleText !== stepText &&
            bubbleText !== lastSpokenBubbleRef.current
        ) {
            void voiceService.speakCookingStep(bubbleText);
            lastSpokenBubbleRef.current = bubbleText;
        }
    }, [bubbleText, currentStep, steps]);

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
        cancelledRef.current = false;


        void (async () => {
            await voiceService.stop();
            if (cancelled || cancelledRef.current) {
                return;
            }

            if (isCompleted) {
                // Stop both background musics to ensure only one plays
                await backgroundMusic.stop();
                await endBackgroundMusic.stop();
                // Play only first 2 seconds of end.mp3 (one-shot) if not cancelled
                if (!cancelledRef.current) {
                    await uiSounds.playOneShotSound(
                        require('../../assets/audio/end.mp3'),
                        1.0, // max volume
                        2000, // 2 seconds
                        cancelledRef
                    );
                }

                // EXTRA CANCELLATION CHECK after end.mp3
                if (cancelledRef.current || (globalThis as any).__COOKING_CANCEL_REF?.current) {
                    await endBackgroundMusic.stop();
                    await backgroundMusic.start();
                    await backgroundMusic.resume();
                    return;
                }

                // Only play end background music if not muted and not cancelled
                const bgMusicPromise = (async () => {
                    if (!backgroundMusic.isMuted() && !cancelledRef.current && !(globalThis as any).__COOKING_CANCEL_REF?.current) {
                        await endBackgroundMusic.start();
                        // Check again before resuming
                        if (!cancelledRef.current && !(globalThis as any).__COOKING_CANCEL_REF?.current) {
                            await endBackgroundMusic.resume();
                        } else {
                            await endBackgroundMusic.stop();
                        }
                    }
                })();
                // Only play TTS if not muted
                const ttsPromise = voiceService.isMuted()
                    ? Promise.resolve()
                    : voiceService.speakCookingCompletion();
                await Promise.all([bgMusicPromise, ttsPromise]);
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
            cancelledRef.current = true;
            (globalThis as any).__COOKING_CANCEL_REF = cancelledRef;
            void endBackgroundMusic.stop();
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

    const handlePreviousStep = async () => {
        // Mark cancellation so useEffect music logic will not play end-bg-music
        cancelledRef.current = true;
        (globalThis as any).__COOKING_CANCEL_REF = cancelledRef;
        // Always stop both musics before resuming
        await endBackgroundMusic.stop();
        await backgroundMusic.stop();
        if (isCompleted) {
            // Resume main background music
            await backgroundMusic.start();
            await backgroundMusic.resume();
            setIsCompleted(false);
        } else if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
            await backgroundMusic.start();
            await backgroundMusic.resume();
        } else {
            onNavigate(backScreen);
            await backgroundMusic.start();
            await backgroundMusic.resume();
        }
    };

    const executeGoBack = async () => {
        cancelledRef.current = true;
        (globalThis as any).__COOKING_CANCEL_REF = cancelledRef;
        await endBackgroundMusic.stop();
        await handlePreviousStep();
    };

    const handleBackPress = async () => {
        await uiSounds.playButtonClick();
        if (timerState === 'running' || timerState === 'exceeded') {
            setTimerState('stopped');
            setShowBackConfirmModal(true);
            return;
        }
        await executeGoBack();
    };

    const handleNextPress = async () => {
        await uiSounds.playButtonClick();
        if (timerState === 'running' || timerState === 'exceeded') {
             setTimerState('stopped');
        }
        handleNextStep();
    };

    const handleDonePress = async () => {
        await uiSounds.playButtonClick();
        await voiceService.stop();
        setShowFeedbackModal(true);
    };

    const handleSubmitFeedback = async () => {
        if (rating < 1 || isSubmittingFeedback) {
            return;
        }

        setIsSubmittingFeedback(true);
        setFeedbackStatus('idle');
        await uiSounds.playButtonClick();

        try {
            const currentUser = auth.currentUser;
            if (!currentUser) {
                throw new Error('User not signed in');
            }
            // Always get a fresh token (auto-refreshes if expired)
            const token = await currentUser.getIdToken(true);
            const recipeId = recipe.id || recipe.title;
            console.log('[handleSubmitFeedback] Submitting review:', { token, recipeId, rating, feedbackComment, recipe });
            await addReview(token, recipeId, rating, feedbackComment.trim(), { ...recipe, id: recipeId });
            setFeedbackStatus('success');
            // Close modal and navigate after a brief success message
            setTimeout(() => {
                setIsSubmittingFeedback(false);
                setShowFeedbackModal(false);
                onNavigate('Home');
            }, 1200);
        } catch (error) {
            console.warn('Failed to submit review:', error);
            setFeedbackStatus('error');
            setIsSubmittingFeedback(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                nestedScrollEnabled
            >
                {isCompleted ? (
                    <>
                        <View style={{ marginBottom: 8 }}>
                            <Text style={[styles.stepNumber, { textAlign: 'center' }]}>Your Dish Is Ready!</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 24 }}>
                                <TouchableOpacity
                                    style={{ flexDirection: 'row', alignItems: 'center' }}
                                    onPress={async () => {
                                        if (!isFavorite) {
                                            await uiSounds.playSelectClick();
                                            setIsFavorite(true);
                                            if (onAddFavorite) onAddFavorite(recipe);
                                        } else {
                                            await uiSounds.playDeselectClick();
                                            setIsFavorite(false);
                                            if (onAddFavorite) onAddFavorite(recipe);
                                        }
                                    }}
                                    accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                                    disabled={!isCompleted}
                                >
                                    <MaterialIcon
                                        name={isFavorite ? 'heart' : 'heart-outline'}
                                        size={24}
                                        color={isFavorite ? '#000' : '#000'}
                                    />
                                    <Text style={{ marginLeft: 6, color: colors.bodyText, fontWeight: '600', fontSize: 15 }}>
                                        {isFavorite ? 'Added to Favourites' : 'Add to Favourites'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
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
                    <>
                        <Text style={[styles.stepNumber, { marginTop: 32 }]}>
                            Step {currentStep + 1} of {totalSteps}
                        </Text>
                        <View style={[styles.contentWrapper, styles.contentWrapperLarge, { marginTop: 16 }]}> 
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
                                        <Text style={[styles.stepDescription, (timerState === 'exceeded' || isOverheating) && {color: 'red'}]}>
                                            {bubbleText}
                                        </Text>

                                        {isOverheating && (
                                            <TouchableOpacity 
                                                onPress={handleManagedIt} 
                                                style={[styles.timerBtn, { marginTop: 16, backgroundColor: '#E53935' }]}
                                            >
                                                <Text style={[styles.timerBtnText, { color: 'white' }]}>I Managed It</Text>
                                            </TouchableOpacity>
                                        )}

                                        {totalTimerSeconds > 0 && !isOverheating && (
                                            <View style={styles.timerWrapper}>
                                                <Text style={[styles.timerDisplay, timerState === 'exceeded' && styles.timerDisplayDanger]}>
                                                    {timerState === 'exceeded' ? '+' : ''}
                                                    {formatTime(timerState === 'exceeded' ? timeExceeded : timeRemaining)}
                                                </Text>
                                                
                                                {timerState === 'idle' && (
                                                    <TouchableOpacity onPress={() => setTimerState('running')} style={styles.timerBtn}>
                                                        <Text style={styles.timerBtnText}>Start Timer</Text>
                                                    </TouchableOpacity>
                                                )}
                                                
                                                {(timerState === 'running' || timerState === 'exceeded') && (
                                                    <TouchableOpacity 
                                                        onPress={() => setTimerState('stopped')} 
                                                        style={[styles.timerBtn, styles.timerBtnStop]}
                                                    >
                                                        <Text style={styles.timerBtnText}>Stop Timer</Text>
                                                    </TouchableOpacity>
                                                )}
                                                
                                                {timerState === 'stopped' && (
                                                    <View style={{ flexDirection: 'row', gap: 12 }}>
                                                        <TouchableOpacity 
                                                            onPress={() => setTimerState(timeExceeded > 0 ? 'exceeded' : 'running')} 
                                                            style={styles.timerBtn}
                                                        >
                                                            <Text style={styles.timerBtnText}>Resume</Text>
                                                        </TouchableOpacity>
                                                        
                                                        <TouchableOpacity 
                                                            onPress={() => { 
                                                                setTimerState('running'); 
                                                                setTimeRemaining(totalTimerSeconds); 
                                                                setTimeExceeded(0); 
                                                            }} 
                                                            style={[styles.timerBtn, { backgroundColor: '#FF8C00' }]}
                                                        >
                                                            <Text style={styles.timerBtnText}>Start Over</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                )}
                                            </View>
                                        )}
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
                onNavigate={(route) => {
                    if (timerState === 'running' || timerState === 'exceeded') {
                        setTimerState('stopped');
                        setShowBackConfirmModal(true);
                    } else {
                        onNavigate(route);
                    }
                }}
                requireExitConfirmation
                exitConfirmationTitle="Are you sure you want to go?"
                exitConfirmationMessage="Once you leave this flow, you may need to start your cooking session again."
                exitConfirmationButtonText="Continue"
                isCompleted={isCompleted}
            />

            {/* Back Confirm Modal */}
            <Modal
                visible={showBackConfirmModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowBackConfirmModal(false)}
            >
                <View style={styles.feedbackOverlay}>
                    <View style={[styles.feedbackCard, { minHeight: 200, paddingVertical: 24 }]}>
                        <TouchableOpacity
                            style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}
                            onPress={async () => {
                                await uiSounds.playTapClick();
                                setShowBackConfirmModal(false);
                            }}
                            accessibilityLabel="Close modal"
                        >
                            <MaterialIcon name="close" size={28} color={colors.bodyText} />
                        </TouchableOpacity>
                        <Text style={[styles.feedbackTitle, { marginTop: 16 }]}>Are you sure you want to go back?</Text>
                        <Text style={styles.feedbackSubtitle}>
                            If you go back now your timer will stop and you need to start again.
                        </Text>
                        <View style={{ marginTop: 16, alignItems: 'center' }}>
                            <TouchableOpacity
                                style={[buttonStyles.button, { backgroundColor: colors.primary, width: 140 }]}
                                onPress={() => {
                                    setShowBackConfirmModal(false);
                                    executeGoBack();
                                }}
                            >
                                <Text style={buttonStyles.text}>Continue</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={showFeedbackModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowFeedbackModal(false)}
            >
                <View style={styles.feedbackOverlay}>
                    <View style={styles.feedbackCard}>
                        <TouchableOpacity
                            style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}
                            onPress={async () => {
                                await uiSounds.playTapClick();
                                setShowFeedbackModal(false);
                            }}
                            accessibilityLabel="Close feedback modal"
                        >
                            <MaterialIcon name="close" size={28} color={colors.bodyText} />
                        </TouchableOpacity>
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
        width: 325, // reduced by 25px
        height: 525, // reduced by 50px for better fit
        alignSelf: 'center',
        top: 8,
        backgroundColor: colors.cardBackground,
        elevation: 4,
    },
    contentWrapperLarge: {
        width: 340, // 15px larger
        height: 540, // 15px larger
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    character: {
        position: 'absolute',
        top: 170,
        width: 305, // reduced by 25px
        height: 435, // reduced by 25px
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
    timerWrapper: {
        marginTop: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        padding: 12,
    },
    timerDisplay: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 8,
    },
    timerDisplayDanger: {
        color: 'red',
    },
    timerBtn: {
        backgroundColor: colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20,
    },
    timerBtnStop: {
        backgroundColor: 'red',
    },
    timerBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
