import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSettings } from "../src/context/SettingsContext";
import { loadData, resetData } from "../src/services/storage";

export default function SettingsScreen() {
  const { dark, soundEnabled, toggleDark, toggleSound } = useSettings();
  const [profileData, setProfileData] = useState({
    totalTestsTaken: 0,
    totalCorrectAnswers: 0,
    totalWrongAnswers: 0,
    averageScore: 0,
    testHistory: [] as any[],
  });

  const themeStyles = dark ? darkTheme : lightTheme;

  useFocusEffect(
    useCallback(() => {
      loadData().then((d) =>
        setProfileData({
          totalTestsTaken: d.totalTestsTaken,
          totalCorrectAnswers: d.totalCorrectAnswers,
          totalWrongAnswers: d.totalWrongAnswers,
          averageScore: d.averageScore,
          testHistory: d.testHistory,
        })
      );
    }, [])
  );

  const handleClearProgress = () => {
    Alert.alert(
      "Ma'lumotlarni tozalash",
      "Barcha test natijalari o'chiriladi. Davom etasizmi?",
      [
        { text: "Bekor qilish", style: "cancel" },
        {
          text: "Ha, tozalash",
          style: "destructive",
          onPress: async () => {
            await resetData();
            setProfileData({
              totalTestsTaken: 0,
              totalCorrectAnswers: 0,
              totalWrongAnswers: 0,
              averageScore: 0,
              testHistory: [],
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, themeStyles.container]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Text style={[styles.header, themeStyles.text]}>Sozlamalar</Text>

          {/* Profile Statistics Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, themeStyles.text]}>Sizning statistikalar</Text>
            
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, themeStyles.card]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#3b82f6' }]}>
                  <Text style={styles.statIcon}>📝</Text>
                </View>
                <Text style={[styles.statValue, themeStyles.text]}>
                  {profileData.totalTestsTaken}
                </Text>
                <Text style={[styles.statLabel, themeStyles.subText]}>Ishlangan testlar</Text>
              </View>

              <View style={[styles.statCard, themeStyles.card]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#10b981' }]}>
                  <Text style={styles.statIcon}>✓</Text>
                </View>
                <Text style={[styles.statValue, themeStyles.text]}>
                  {profileData.totalCorrectAnswers}
                </Text>
                <Text style={[styles.statLabel, themeStyles.subText]}>To'g'ri javoblar</Text>
              </View>

              <View style={[styles.statCard, themeStyles.card]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#ef4444' }]}>
                  <Text style={styles.statIcon}>✗</Text>
                </View>
                <Text style={[styles.statValue, themeStyles.text]}>
                  {profileData.totalWrongAnswers}
                </Text>
                <Text style={[styles.statLabel, themeStyles.subText]}>Noto'g'ri javoblar</Text>
              </View>

              <View style={[styles.statCard, themeStyles.card]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#f59e0b' }]}>
                  <Text style={styles.statIcon}>⭐</Text>
                </View>
                <Text style={[styles.statValue, themeStyles.text]}>
                  {profileData.averageScore}%
                </Text>
                <Text style={[styles.statLabel, themeStyles.subText]}>O'rtacha ballar</Text>
              </View>
            </View>
          </View>

          {/* Test History Section */}
          {profileData.testHistory.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, themeStyles.text]}>Test tarixi</Text>
              {profileData.testHistory.slice(0, 10).map((test, index) => {
                const date = new Date(test.date);
                const dateStr = date.toLocaleDateString('uz-UZ', { 
                  day: '2-digit', 
                  month: 'short',
                  year: 'numeric'
                });
                const timeStr = date.toLocaleTimeString('uz-UZ', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                });
                const passed = test.score >= 70;
                
                return (
                  <View key={index} style={[styles.historyCard, themeStyles.card]}>
                    <View style={styles.historyLeft}>
                      <View style={[
                        styles.historyBadge, 
                        { backgroundColor: passed ? '#10b981' : '#ef4444' }
                      ]}>
                        <Text style={styles.historyBadgeText}>
                          {passed ? '✓' : '✗'}
                        </Text>
                      </View>
                      <View style={styles.historyInfo}>
                        <Text style={[styles.historyDate, themeStyles.text]}>{dateStr}</Text>
                        <Text style={[styles.historyTime, themeStyles.subText]}>{timeStr}</Text>
                      </View>
                    </View>
                    <View style={[
                      styles.historyScore,
                      { backgroundColor: passed ? '#d1fae5' : '#fee2e2' }
                    ]}>
                      <Text style={[
                        styles.historyScoreText,
                        { color: passed ? '#10b981' : '#ef4444' }
                      ]}>
                        {test.score}%
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Settings Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, themeStyles.text]}>Sozlamalar</Text>

            <View style={[styles.row, themeStyles.card]}>
              <View style={styles.rowContent}>
                <Text style={[styles.rowTitle, themeStyles.text]}> Ovozli effektlar</Text>
                <Text style={[styles.rowSubtitle, themeStyles.subText]}>
                  Ovozli effektlar yoqish/qo'shish
                </Text>
              </View>
              <Switch 
                value={soundEnabled} 
                onValueChange={toggleSound}
                trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                thumbColor={soundEnabled ? '#fff' : '#f4f4f5'}
              />
            </View>

            <View style={[styles.row, themeStyles.card]}>
              <View style={styles.rowContent}>
                <Text style={[styles.rowTitle, themeStyles.text]}>Tungi rejim</Text>
                <Text style={[styles.rowSubtitle, themeStyles.subText]}>
                  Tungi rejim va yorqin rejim o'rtasida o'tish
                </Text>
              </View>
              <Switch 
                value={dark} 
                onValueChange={toggleDark}
                trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                thumbColor={dark ? '#fff' : '#f4f4f5'}
              />
            </View>
          </View>

          {/* Actions Section */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.actionButton, themeStyles.button]}
              onPress={handleClearProgress}
            >
              <Text style={styles.actionText}>🗑️ Ma'lumotlarni tozalash</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const lightTheme = StyleSheet.create({
  container: { backgroundColor: "#f8fafc" },
  text: { color: "#0f172a" },
  subText: { color: "#64748b" },
  card: { 
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  button: { backgroundColor: "#ef4444" },
  buttonText: { color: "#fff" },
});

const darkTheme = StyleSheet.create({
  container: { backgroundColor: "#0a0e1a" },
  text: { color: "#f1f5f9" },
  subText: { color: "#94a3b8" },
  card: { 
    backgroundColor: "#1a1f35",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  button: { backgroundColor: "#dc2626" },
  buttonText: { color: "#fff" },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 24,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  row: {
    width: "100%",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowContent: {
    flex: 1,
    marginRight: 12,
  },
  rowTitle: { 
    fontSize: 16, 
    fontWeight: "600",
    marginBottom: 4,
  },
  rowSubtitle: { 
    fontSize: 13,
    lineHeight: 18,
  },
  actionButton: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  actionText: { 
    fontSize: 16, 
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
  historyCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  historyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  historyBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  historyBadgeText: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "700",
  },
  historyInfo: {
    gap: 2,
  },
  historyDate: {
    fontSize: 15,
    fontWeight: "600",
  },
  historyTime: {
    fontSize: 12,
  },
  historyScore: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  historyScoreText: {
    fontSize: 16,
    fontWeight: "800",
  },
});