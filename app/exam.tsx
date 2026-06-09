import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSettings } from '../src/context/SettingsContext';
import { updateStatistics } from '../src/services/storage';
import { getTestSession, getImageSource } from '../src/utils/questions';

const { width, height } = Dimensions.get('window');
const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44;

type ExamStage = 'settings' | 'exam' | 'results';
type Language = 'lotin' | 'kirill' | 'rus';

export default function ExamScreen() {
  const { dark } = useSettings();
  const theme = dark ? darkStyles : lightStyles;
  const router = useRouter();
  const navigation = useNavigation();

  const [stage, setStage] = useState<ExamStage>('settings');
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<20 | 50>(20);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('lotin');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(true);
  const [autoAdvancePausedFor, setAutoAdvancePausedFor] = useState<Set<number>>(new Set());

  // Swipe disabled: replace gesture-based navigation with explicit Prev/Next buttons.
  const panResponder = useRef({ panHandlers: {} }).current;

  // Question numbers scroll ref (ensure active number is visible)
  const qScrollRef = useRef<ScrollView | null>(null);
  const BUTTON_WIDTH = 44; // matches styles.questionNumberBtn width + spacing
  const BUTTON_GAP = 8;

  useEffect(() => {
    // scroll to make active question centered-ish in the numbers row
    if (!qScrollRef.current) return;
    const index = currentQuestionIndex;
    const targetX = Math.max(0, index * (BUTTON_WIDTH + BUTTON_GAP) - (width / 2) + BUTTON_WIDTH / 2);
    try {
      qScrollRef.current.scrollTo({ x: targetX, animated: true });
    } catch (e) {
      // ignore if scroll fails
    }
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (stage === 'exam') {
      navigation.setOptions({ tabBarStyle: { display: 'none' } });
    } else {
      navigation.setOptions({ tabBarStyle: { display: 'flex' } });
    }
  }, [stage, navigation]);

  useEffect(() => {
    let id: ReturnType<typeof setInterval> | null = null;
    if (timerActive && timeLeft > 0) {
      id = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            handleFinishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (id !== null) clearInterval(id as unknown as number);
    };
  }, [timerActive, timeLeft]);

  // Auto advance after answer
  useEffect(() => {
    if (!questions[currentQuestionIndex]) return;
    
    const currentAnswer = answers[questions[currentQuestionIndex].id];
    if (!currentAnswer) return;

    // If auto-advance was paused for this question (user navigated back here), do not auto-advance.
    if (autoAdvancePausedFor.has(currentQuestionIndex)) return;

    const timer = setTimeout(() => {
      // Find next unanswered question
      let nextIndex = -1;
      for (let i = currentQuestionIndex + 1; i < questions.length; i++) {
        if (!answers[questions[i].id]) {
          nextIndex = i;
          break;
        }
      }

      // If no unanswered questions found, go to next question
      if (nextIndex === -1 && currentQuestionIndex < questions.length - 1) {
        nextIndex = currentQuestionIndex + 1;
      }

      if (nextIndex !== -1) {
        setCurrentQuestionIndex(nextIndex);
        // pan disabled — noop
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [answers, currentQuestionIndex, questions]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartExam = () => {
    let lang: 'uz_lat' | 'uz_cyr' | 'ru' = 'uz_lat';
    if (selectedLanguage === 'lotin') {
      lang = 'uz_lat';
    } else if (selectedLanguage === 'kirill') {
      lang = 'uz_cyr';
    } else if (selectedLanguage === 'rus') {
      lang = 'ru';
    }

    const raw = getTestSession(lang, selectedQuestionCount);

    const ui = raw.map((q: any) => {
      const langContent = q.content[lang];
      const opts = langContent.options.map((opt: any) => ({
        id: String.fromCharCode(96 + opt.id), // 1->a, 2->b, etc.
        text: opt.text,
        isCorrect: opt.is_correct,
      }));
      const correct = opts.find((o: any) => o.isCorrect);
      const correctId = correct ? correct.id : opts[0]?.id;

      const imageSource = q.media_url ? getImageSource(q.media_url) : null;

      return {
        id: q.task_info.global_id,
        question: langContent.text,
        image: imageSource,
        options: opts.map((o: any) => ({ id: o.id, text: o.text })),
        correctAnswer: correctId,
      };
    });

    setQuestions(ui);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setStage('exam');
    setTimerActive(true);
    setTimeLeft(selectedQuestionCount === 20 ? 25 * 60 : 50 * 60);
  };

  const handleAnswerSelect = (optionId: string) => {
    if (!questions[currentQuestionIndex]) return;

    const questionId = questions[currentQuestionIndex].id;

    // Only allow selection if not already answered
    if (answers[questionId]) return;

    setAnswers((prev) => {
      const next = { ...prev, [questionId]: optionId };

      // If current is last question, auto-finish shortly
      if (currentQuestionIndex === questions.length - 1) {
        setTimeout(() => {
          handleFinishExam();
        }, 900);
      }

      return next;
    });
  };

  const handleQuestionJump = (index: number) => {
    if (index >= 0 && index < questions.length) {
      // If user navigates back to a previous question manually, pause auto-advance for that question.
      if (index < currentQuestionIndex) {
        setAutoAdvancePausedFor((prev) => {
          const s = new Set(prev);
          s.add(index);
          return s;
        });
      }

      setCurrentQuestionIndex(index);
      // pan disabled — noop
    }
  };

  const handleExitExam = () => {
    setShowExitDialog(false);
    setTimerActive(false);
    router.back();
  };

  const handleFinishExam = async () => {
    setTimerActive(false);
    setShowFinishDialog(false);
    
    // Calculate results
    const res = calculateResults();
    
    // Save immediately to storage
    try {
      await updateStatistics(res.correct, res.incorrect, res.timeSpent);
    } catch (e) {
      console.warn('Failed to persist test result', e);
    }
    
    // Show results
    setStage('results');
  };

  const calculateResults = () => {
    let correct = 0;
    let incorrect = 0;
    questions.forEach((question) => {
      const userAnswer = answers[question.id];
      if (userAnswer) {
        if (userAnswer === question.correctAnswer) {
          correct++;
        } else {
          incorrect++;
        }
      }
    });

    const total = Math.max(questions.length, 1);
    const percentage = Math.round((correct / total) * 100);
    const timeSpent = (selectedQuestionCount === 20 ? 25 * 60 : 50 * 60) - timeLeft;

    return { correct, incorrect, percentage, timeSpent };
  };

  const getOptionStyle = (optionId: string) => {
    if (!questions[currentQuestionIndex]) return {};
    
    const userAnswer = answers[questions[currentQuestionIndex].id];
    const correctAnswer = questions[currentQuestionIndex].correctAnswer;
    
    if (!userAnswer || !showCorrectAnswer) {
      if (optionId === userAnswer) {
        return styles.optionSelected;
      }
      return {};
    }
    
    if (optionId === correctAnswer) {
      return styles.optionCorrect;
    }
    
    if (optionId === userAnswer && userAnswer !== correctAnswer) {
      return styles.optionIncorrect;
    }
    
    return {};
  };

  const getRadioStyle = (optionId: string) => {
    if (!questions[currentQuestionIndex]) return {};
    
    const userAnswer = answers[questions[currentQuestionIndex].id];
    const correctAnswer = questions[currentQuestionIndex].correctAnswer;
    
    if (!userAnswer || !showCorrectAnswer) {
      if (optionId === userAnswer) {
        return { borderColor: '#4A90E2', backgroundColor: '#4A90E2' };
      }
      return {};
    }
    
    if (optionId === correctAnswer) {
      return { borderColor: '#10b981', backgroundColor: '#10b981' };
    }
    
    if (optionId === userAnswer && userAnswer !== correctAnswer) {
      return { borderColor: '#ef4444', backgroundColor: '#ef4444' };
    }
    
    return {};
  };

  const getQuestionNumberStyle = (questionId: number) => {
    const userAnswer = answers[questionId];
    if (!userAnswer) return {};

    const question = questions.find(q => q.id === questionId);
    if (!question) return {};

    if (userAnswer === question.correctAnswer) {
      return { backgroundColor: '#10b981' }; // Green for correct
    } else {
      return { backgroundColor: '#ef4444' }; // Red for incorrect
    }
  };

  // Settings Screen
  if (stage === 'settings') {
    return (
      <View style={[styles.container, theme.container]}>
        <StatusBar 
          barStyle={dark ? 'light-content' : 'dark-content'} 
          backgroundColor={dark ? '#0f1419' : '#f8f9fa'}
          translucent={false}
        />
        <SafeAreaView style={styles.safeArea}>
          <View style={[styles.settingsHeader, theme.settingsHeader]}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={dark ? '#fff' : '#1a1d3d'} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, theme.text]}>Sozlamalar</Text>
            <View style={styles.headerRight} />
          </View>

          <View style={styles.settingsContent}>
            <View style={styles.heroSection}>
              <View style={styles.heroIconContainer}>
                <MaterialCommunityIcons name="file-document-edit" size={44} color="#4A90E2" />
              </View>
              <Text style={[styles.heroSubtitle, theme.subText]}>Test ishlash</Text>
            </View>

            <View style={[styles.settingCard, theme.settingCard]}>
              <Text style={[styles.settingTitle, theme.text]}>Savollar soni</Text>
              <View style={styles.countRow}>
                <TouchableOpacity
                  style={[styles.countBtn, theme.countOption, selectedQuestionCount === 20 && styles.countBtnActive]}
                  onPress={() => setSelectedQuestionCount(20)}
                >
                  <Text style={[styles.countNum, theme.text, selectedQuestionCount === 20 && styles.countNumActive]}>20</Text>
                  <Text style={[styles.countTime, theme.subText]}>25 min</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.countBtn, theme.countOption, selectedQuestionCount === 50 && styles.countBtnActive]}
                  onPress={() => setSelectedQuestionCount(50)}
                >
                  <Text style={[styles.countNum, theme.text, selectedQuestionCount === 50 && styles.countNumActive]}>50</Text>
                  <Text style={[styles.countTime, theme.subText]}>50 min</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.settingCard, theme.settingCard]}>
              <Text style={[styles.settingTitle, theme.text]}>Til</Text>
              <View style={styles.langRow}>
                {[
                  { key: 'lotin', label: 'Lotin' },
                  { key: 'kirill', label: 'Кирилл' },
                  { key: 'rus', label: 'Русский' },
                ].map((lang) => (
                  <TouchableOpacity
                    key={lang.key}
                    style={[styles.langBtn, theme.languageOption, selectedLanguage === lang.key && styles.langBtnActive]}
                    onPress={() => setSelectedLanguage(lang.key as Language)}
                  >
                    <Text style={[styles.langText, theme.text, selectedLanguage === lang.key && styles.langTextActive]}>
                      {lang.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={[styles.settingCard, theme.settingCard]}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <MaterialCommunityIcons name="check-circle" size={22} color="#10b981" />
                  <Text style={[styles.toggleTitle, theme.text]}>To'g'ri javobni ko'rsatish</Text>
                </View>
                <Switch
                  value={showCorrectAnswer}
                  onValueChange={setShowCorrectAnswer}
                  trackColor={{ false: '#cbd5e1', true: '#86efac' }}
                  thumbColor={showCorrectAnswer ? '#10b981' : '#f1f5f9'}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.startButton} onPress={handleStartExam}>
              <MaterialCommunityIcons name="play-circle" size={22} color="#fff" />
              <Text style={styles.startButtonText}>Boshlash</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Exam Screen
  if (stage === 'exam') {
    const currentQuestion = questions[currentQuestionIndex];
    const userAnswer = currentQuestion ? answers[currentQuestion.id] : null;
    const answeredCount = Object.keys(answers).length;

    return (
      <View style={[styles.examContainer, theme.examContainer]}>
        <StatusBar barStyle="light-content" backgroundColor="#4A90E2" translucent={false} />
        <SafeAreaView style={styles.safeArea}>
          <View style={[styles.examHeader, { backgroundColor: dark ? '#0b1220' : '#4A90E2' }]}>
            <TouchableOpacity onPress={() => setShowExitDialog(true)}>
              <Ionicons name="close" size={26} color="#fff" />
            </TouchableOpacity>
            <View style={styles.timerContainer}>
              <MaterialCommunityIcons name="timer-outline" size={18} color="#fff" />
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
            </View>
            <TouchableOpacity onPress={() => setShowFinishDialog(true)}>
              <Text style={[styles.finishText, { color: dark ? '#e6eef8' : '#fff' }]}>Tugatish</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.questionNumbersContainer, { backgroundColor: dark ? '#0b1220' : '#fff', borderBottomColor: dark ? 'rgba(255,255,255,0.06)' : '#e8ecf4' }]}>
            <ScrollView
              ref={(r) => { qScrollRef.current = r; }}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.questionNumbersContent}
            >
              {questions.map((q, index) => (
                <TouchableOpacity
                  key={q.id}
                  style={[
                    styles.questionNumberBtn,
                    index === currentQuestionIndex && styles.questionNumberBtnActive,
                    answers[q.id] && styles.questionNumberBtnAnswered,
                    getQuestionNumberStyle(q.id),
                  ]}
                  onPress={() => handleQuestionJump(index)}
                >
                  <Text style={[styles.questionNumberBtnText, (index === currentQuestionIndex || answers[q.id]) && styles.questionNumberBtnTextActive]}>
                    {index + 1}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.questionWrapper}>
            <ScrollView 
              style={styles.questionScrollView} 
              contentContainerStyle={styles.questionContent}
              showsVerticalScrollIndicator={false}
            >
              {currentQuestion && (
                <>
                  <Text style={[styles.questionCounter, theme.subText]}>
                    Savol {currentQuestionIndex + 1} / {questions.length}
                  </Text>

                  <View style={[styles.questionCard, theme.questionCard]}>
                    <Text style={[styles.questionText, theme.text]}>{currentQuestion.question}</Text>
                    
                    {currentQuestion.image && (
                      <View style={styles.questionImageContainer}>
                        <Image source={currentQuestion.image} style={styles.questionImage} resizeMode="contain" />
                      </View>
                    )}
                  </View>

                  <View style={styles.optionsContainer}>
                    {currentQuestion.options.map((option: any) => (
                      <TouchableOpacity
                        key={option.id}
                        style={[
                          styles.optionCard,
                          theme.optionCard,
                          userAnswer === option.id && styles.optionSelected,
                          getOptionStyle(option.id),
                        ]}
                        onPress={() => handleAnswerSelect(option.id)}
                        disabled={!!userAnswer}
                      >
                        <View style={[styles.radioCircle, userAnswer === option.id && styles.radioCircleSelected, getRadioStyle(option.id)]}>
                          {userAnswer === option.id && <View style={styles.radioInner} />}
                        </View>
                        <Text style={[styles.optionText, theme.optionText, userAnswer === option.id && styles.optionTextSelected]}>
                          {option.text}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={styles.navButtonsRow}>
                    <TouchableOpacity
                      style={styles.navSmallBtn}
                      onPress={() => handleQuestionJump(Math.max(0, currentQuestionIndex - 1))}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.navSmallText}>Orqaga</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.navSmallBtn}
                      onPress={() => handleQuestionJump(Math.min(questions.length - 1, currentQuestionIndex + 1))}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.navSmallText}>Oldinga</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </ScrollView>
          </View>

          <View style={[styles.bottomInfo, theme.bottomInfo]}>
            <Text style={[styles.bottomInfoText, theme.subText]}>
              {answeredCount} / {questions.length} javob
            </Text>
          </View>

          <Modal visible={showExitDialog} transparent animationType="fade" onRequestClose={() => setShowExitDialog(false)}>
            <View style={styles.modalOverlay}>
              <View style={[styles.modalCard, theme.modalCard]}>
                <MaterialCommunityIcons name="alert-circle-outline" size={52} color="#ff9800" />
                <Text style={[styles.modalTitle, theme.text]}>Chiqmoqchimisiz?</Text>
                <Text style={[styles.modalSubtitle, theme.subText]}>Javoblar saqlanmaydi</Text>
                <TouchableOpacity style={styles.modalBtnPrimary} onPress={handleExitExam}>
                  <Text style={styles.modalBtnTextPrimary}>Ha, chiqish</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalBtnSecondary} onPress={() => setShowExitDialog(false)}>
                  <Text style={[styles.modalBtnTextSecondary, theme.subText]}>Bekor qilish</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <Modal visible={showFinishDialog} transparent animationType="fade" onRequestClose={() => setShowFinishDialog(false)}>
            <View style={styles.modalOverlay}>
              <View style={[styles.modalCard, theme.modalCard]}>
                <MaterialCommunityIcons name="check-circle-outline" size={52} color="#10b981" />
                <Text style={[styles.modalTitle, theme.text]}>Tugatmoqchimisiz?</Text>
                <Text style={[styles.modalSubtitle, theme.subText]}>{answeredCount} ta javob</Text>
                <TouchableOpacity style={styles.modalBtnPrimary} onPress={handleFinishExam}>
                  <Text style={styles.modalBtnTextPrimary}>Ha, tugatish</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalBtnSecondary} onPress={() => setShowFinishDialog(false)}>
                  <Text style={[styles.modalBtnTextSecondary, theme.subText]}>Davom etish</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </View>
    );
  }

  // Results
  if (stage === 'results') {
    const { correct, incorrect, percentage, timeSpent } = calculateResults();
    const passed = percentage >= 70;

    return (
      <View style={[styles.resultsContainer, theme.container]}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} translucent={false} />
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.resultsContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.trophyCircle, passed ? styles.trophyCircleSuccess : styles.trophyCircleFail]}>
              <MaterialCommunityIcons name={passed ? 'trophy' : 'trophy-outline'} size={60} color={passed ? '#10b981' : '#94a3b8'} />
            </View>
            <Text style={[styles.resultsTitle, theme.text]}>{passed ? 'Tabriklaymiz!' : 'Muvaffaqiyatsiz'}</Text>
            <Text style={[styles.resultsVariant, theme.subText]}>{selectedQuestionCount} savollik test</Text>
            <View style={[styles.percentageCard, passed ? styles.percentageCardSuccess : styles.percentageCardFail]}>
              <Text style={[styles.percentageNumber, passed ? styles.percentageNumberSuccess : styles.percentageNumberFail]}>{percentage}%</Text>
              <Text style={[styles.percentageStatus, passed ? styles.percentageStatusSuccess : styles.percentageStatusFail]}>
                {passed ? "O'tdingiz" : "O'tolmadingiz"}
              </Text>
            </View>
            <View style={styles.resultsStatsRow}>
              <View style={styles.resultsStatItem}>
                <View style={styles.resultsStatIconSuccess}>
                  <MaterialCommunityIcons name="check-bold" size={26} color="#10b981" />
                </View>
                <Text style={[styles.resultsStatNumber, theme.text]}>{correct}</Text>
                <Text style={[styles.resultsStatLabel, theme.subText]}>To'g'ri</Text>
              </View>
              <View style={styles.resultsStatItem}>
                <View style={styles.resultsStatIconError}>
                  <MaterialCommunityIcons name="close-thick" size={26} color="#ef4444" />
                </View>
                <Text style={[styles.resultsStatNumber, theme.text]}>{incorrect}</Text>
                <Text style={[styles.resultsStatLabel, theme.subText]}>Xato</Text>
              </View>
              <View style={styles.resultsStatItem}>
                <View style={styles.resultsStatIconTime}>
                  <MaterialCommunityIcons name="clock-outline" size={26} color="#2196f3" />
                </View>
                <Text style={[styles.resultsStatNumber, theme.text]}>{formatTime(timeSpent)}</Text>
                <Text style={[styles.resultsStatLabel, theme.subText]}>Vaqt</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.retryButton} onPress={() => setStage('settings')}>
              <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
              <Text style={styles.retryButtonText}>Qayta urinish</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.homeButtonResult, theme.homeButtonResult]} onPress={() => router.back()}>
              <Ionicons name="home-outline" size={20} color="#64748b" />
              <Text style={[styles.homeButtonResultText, theme.subText]}>Bosh sahifa</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0 },
  settingsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerRight: { width: 40 },
  settingsContent: { flex: 1, padding: 18 },
  heroSection: { alignItems: 'center', marginBottom: 20 },
  heroIconContainer: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#e3f2fd', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroSubtitle: { fontSize: 14, textAlign: 'center' },
  settingCard: { borderRadius: 14, padding: 14, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  settingTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  countRow: { flexDirection: 'row', gap: 8 },
  countBtn: { flex: 1, borderRadius: 10, padding: 12, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center' },
  countBtnActive: { borderColor: '#4A90E2', backgroundColor: '#e3f2fd' },
  countNum: { fontSize: 24, fontWeight: '800', marginBottom: 2 },
  countNumActive: { color: '#4A90E2' },
  countTime: { fontSize: 12 },
  langRow: { flexDirection: 'row', gap: 6 },
  langBtn: { flex: 1, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  langBtnActive: { borderColor: '#4A90E2', backgroundColor: '#e3f2fd' },
  langText: { fontSize: 13, fontWeight: '600' },
  langTextActive: { color: '#4A90E2' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  toggleTitle: { fontSize: 14, fontWeight: '700' },
  startButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4A90E2', paddingVertical: 14, borderRadius: 14, gap: 6, marginTop: 6 },
  startButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  
  examContainer: { flex: 1 },
  examHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#4A90E2' },
  timerContainer: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timerText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  finishText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  questionNumbersContainer: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  questionNumbersContent: { paddingHorizontal: 10, paddingVertical: 8, gap: 6 },
  questionNumberBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  questionNumberBtnActive: { backgroundColor: '#4A90E2' },
  questionNumberBtnAnswered: { backgroundColor: '#e2e8f0' },
  questionNumberBtnText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  questionNumberBtnTextActive: { color: '#fff' },
  
  questionWrapper: { flex: 1 },
  questionScrollView: { flex: 1 },
  questionContent: { padding: 16, paddingBottom: 100 },
  questionCounter: { fontSize: 15, marginBottom: 12, fontWeight: '600' },
  questionCard: { borderRadius: 14, padding: 16, marginBottom: 16 },
  questionText: { fontSize: 18, lineHeight: 28, fontWeight: '600', marginBottom: 12 },
  questionImageContainer: { width: '100%', height: 240, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f8f9fa', marginTop: 8 },
  questionImage: { width: '100%', height: '100%' },
  
  optionsContainer: { gap: 12, marginTop: 16 },
  optionCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, borderWidth: 2, borderColor: '#e2e8f0', gap: 12 },
  optionSelected: { borderColor: '#4A90E2', backgroundColor: '#e3f2fd' },
  optionCorrect: { borderColor: '#10b981', backgroundColor: '#d1fae5' },
  optionIncorrect: { borderColor: '#ef4444', backgroundColor: '#fee2e2' },
  radioCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#cbd5e1', alignItems: 'center', justifyContent: 'center' },
  radioCircleSelected: { borderColor: '#4A90E2' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
  optionText: { flex: 1, fontSize: 16, lineHeight: 24 },
  optionTextSelected: { fontWeight: '600' },
  
  swipeHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 20 },
  swipeHintText: { fontSize: 13, color: '#94a3b8' },
  navButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  navSmallBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#e6eef8' },
  navSmallText: { fontWeight: '700' },
  
  bottomInfo: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1 },
  bottomInfoText: { fontSize: 14, fontWeight: '600' },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { borderRadius: 20, padding: 28, width: '100%', maxWidth: 340, alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginTop: 14, marginBottom: 6 },
  modalSubtitle: { fontSize: 14, textAlign: 'center', marginBottom: 20 },
  modalBtnPrimary: { width: '100%', backgroundColor: '#4A90E2', paddingVertical: 13, borderRadius: 12, marginBottom: 8 },
  modalBtnTextPrimary: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  modalBtnSecondary: { paddingVertical: 8 },
  modalBtnTextSecondary: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  
  resultsContainer: { flex: 1 },
  resultsContent: { padding: 20, alignItems: 'center' },
  trophyCircle: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center', marginTop: 35, marginBottom: 20 },
  trophyCircleSuccess: { backgroundColor: '#d1fae5' },
  trophyCircleFail: { backgroundColor: '#f1f5f9' },
  resultsTitle: { fontSize: 26, fontWeight: '800', marginBottom: 5 },
  resultsVariant: { fontSize: 14, marginBottom: 28 },
  percentageCard: { width: '100%', borderRadius: 18, padding: 36, alignItems: 'center', marginBottom: 28 },
  percentageCardSuccess: { backgroundColor: '#d1fae5' },
  percentageCardFail: { backgroundColor: '#f1f5f9' },
  percentageNumber: { fontSize: 68, fontWeight: '800', marginBottom: 6 },
  percentageNumberSuccess: { color: '#10b981' },
  percentageNumberFail: { color: '#94a3b8' },
  percentageStatus: { fontSize: 18, fontWeight: '700' },
  percentageStatusSuccess: { color: '#10b981' },
  percentageStatusFail: { color: '#94a3b8' },
  resultsStatsRow: { flexDirection: 'row', gap: 10, width: '100%', marginBottom: 28 },
  resultsStatItem: { flex: 1, alignItems: 'center' },
  resultsStatIconSuccess: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#d1fae5', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  resultsStatIconError: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  resultsStatIconTime: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#e3f2fd', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  resultsStatNumber: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  resultsStatLabel: { fontSize: 11, textAlign: 'center' },
  retryButton: { width: '100%', backgroundColor: '#4A90E2', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14, borderRadius: 14, marginBottom: 10 },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  homeButtonResult: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14, borderRadius: 14 },
  homeButtonResultText: { fontSize: 15, fontWeight: '600' },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: '#f8f9fa' },
  text: { color: '#1a1d3d' },
  subText: { color: '#64748b' },
  settingsHeader: { backgroundColor: '#fff', borderBottomColor: 'rgba(0,0,0,0.05)' },
  settingCard: { backgroundColor: '#fff' },
  countOption: { backgroundColor: '#fff' },
  languageOption: { backgroundColor: '#fff' },
  examContainer: { backgroundColor: '#f8f9fa' },
  questionCard: { backgroundColor: '#fff' },
  optionCard: { backgroundColor: '#fff' },
  optionText: { color: '#1a1d3d' },
  bottomInfo: { backgroundColor: '#fff', borderTopColor: '#e2e8f0' },
  modalCard: { backgroundColor: '#fff' },
  homeButtonResult: { backgroundColor: '#f1f5f9' },
});

const darkStyles = StyleSheet.create({
  container: { backgroundColor: '#0f1419' },
  text: { color: '#fff' },
  subText: { color: '#94a3b8' },
  settingsHeader: { backgroundColor: '#1a1d3d', borderBottomColor: 'rgba(255,255,255,0.1)' },
  settingCard: { backgroundColor: '#1a1d3d' },
  countOption: { backgroundColor: '#1a1d3d' },
  languageOption: { backgroundColor: '#1a1d3d' },
  examContainer: { backgroundColor: '#0f1419' },
  questionCard: { backgroundColor: '#1a1d3d' },
  optionCard: { backgroundColor: '#1a1d3d' },
  optionText: { color: '#fff' },
  bottomInfo: { backgroundColor: '#1a1d3d', borderTopColor: 'rgba(255,255,255,0.1)' },
  modalCard: { backgroundColor: '#1a1d3d' },
  homeButtonResult: { backgroundColor: '#1a1d3d' },
});