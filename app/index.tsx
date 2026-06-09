import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  Image,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSettings } from '../src/context/SettingsContext';
import { loadData } from '../src/services/storage';

const { width } = Dimensions.get('window');

export default function Home() {
  const { dark } = useSettings();
  const router = useRouter();
  const theme = dark ? darkStyles : lightStyles;

  const [userStats, setUserStats] = useState({
    totalTestsTaken: 0,
    totalCorrectAnswers: 0,
    totalWrongAnswers: 0,
    averageScore: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadData().then((d) =>
        setUserStats({
          totalTestsTaken: d.totalTestsTaken,
          totalCorrectAnswers: d.totalCorrectAnswers,
          totalWrongAnswers: d.totalWrongAnswers,
          averageScore: d.averageScore,
        })
      );
    }, [])
  );

  function StatCard({ icon, iconBg, label, value, theme }: any) {
    return (
      <View style={[styles.statCard, theme.statCard]}>
        <View style={[styles.statIcon, { backgroundColor: iconBg }]}>
          <MaterialCommunityIcons name={icon} size={24} color="#2196f3" />
        </View>
        <Text style={[styles.statValue, theme.text]}>{value}</Text>
        <Text style={[styles.statLabel, theme.subText]}>{label}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={[styles.header, theme.header]}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Image source={require("../assets/icon.png")} style={{ width: 50, height: 50, resizeMode: "contain" }} />
          </View>
          <Text style={[styles.logoText, theme.text]}>Avtotestlar.uz</Text>
        </View>
        
        <TouchableOpacity style={styles.menuBtn} onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={26} color={dark ? '#fff' : '#1a1d3d'} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={[styles.container, theme.container]} 
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <View style={[styles.heroCard, theme.heroCard]}>
          <View style={styles.heroIconContainer}>
            <Image source={require("../assets/icon.png")} style={{ width: 90, height: 90, resizeMode: "contain" }} />
          </View>
          <Text style={[styles.heroTitle, theme.heroTitle]}>Haydovchilik guvohnomasini oling!</Text>
          <Text style={[styles.heroSubtitle, theme.heroSubtitle]}>
            Professional tayyorgarlik va zamonaviy test tizimlari bilan muvaffaqiyat kafolati
          </Text>
        </View>

        {/* Main Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.mainActionButton, styles.primaryButton]}
            onPress={() => router.push('/exam')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconContainer}>
              <MaterialCommunityIcons name="play-circle" size={28} color="#fff" />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Test ishlash</Text>
              <Text style={styles.actionSubtitle}>Bilimingizni sinab ko'ring</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainActionButton, styles.secondaryButton]}
            onPress={() => router.push('/signs')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconContainer, styles.secondaryIconBg]}>
              <MaterialCommunityIcons name="traffic-light" size={28} color="#2ecc71" />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, theme.text]}>Yo'l belgilari</Text>
              <Text style={[styles.actionSubtitle, theme.subText]}>Barcha belgilar bilan tanishing</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#2ecc71" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainActionButton, styles.secondaryButton]}
            onPress={() => router.push('/variants')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconContainer, styles.secondaryIconBg]}>
              <MaterialCommunityIcons name="clipboard-list" size={28} color="#9b59b6" />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, theme.text]}>Variantlar</Text>
              <Text style={[styles.actionSubtitle, theme.subText]}>Real imtihon variantlari</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#9b59b6" />
          </TouchableOpacity>
        </View>

        {/* Statistics Section */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, theme.text]}>Sizning natijalaringiz</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon="chart-line"
              iconBg="#e3f2fd"
              label="Ishlangan testlar"
              value={String(userStats.totalTestsTaken)}
              theme={theme}
            />
            <StatCard
              icon="check-circle"
              iconBg="#e8f5e9"
              label="To'g'ri javoblar (%)"
              value={`${userStats.averageScore}%`}
              theme={theme}
            />
            <StatCard
              icon="clock-outline"
              iconBg="#fff3e0"
              label="O'rtacha natija"
              value={`${userStats.averageScore}%`}
              theme={theme}
            />
          </View>
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={[styles.sectionTitle, theme.text]}>Foydali maslahatlar</Text>
          
          <View style={[styles.tipCard, theme.tipCard]}>
            <View style={styles.tipIconWrapper}>
              <MaterialCommunityIcons name="lightbulb-on" size={24} color="#ffc107" />
            </View>
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, theme.text]}>Muntazam mashq qiling</Text>
              <Text style={[styles.tipDescription, theme.subText]}>
                Har kuni kamida 20-30 daqiqa test ishlash muvaffaqiyat kaliti
              </Text>
            </View>
          </View>

          <View style={[styles.tipCard, theme.tipCard]}>
            <View style={styles.tipIconWrapper}>
              <MaterialCommunityIcons name="book-education" size={24} color="#2196f3" />
            </View>
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, theme.text]}>Yo'l qoidalarini o'rganing</Text>
              <Text style={[styles.tipDescription, theme.subText]}>
                Barcha yo'l belgilari va qoidalarni puxta o'zlashtiring
              </Text>
            </View>
          </View>

          <View style={[styles.tipCard, theme.tipCard]}>
            <View style={styles.tipIconWrapper}>
              <MaterialCommunityIcons name="target" size={24} color="#4caf50" />
            </View>
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, theme.text]}>Maqsad qo'ying</Text>
              <Text style={[styles.tipDescription, theme.subText]}>
                Imtihonga tayyorgarlik uchun aniq rejani tuzib oling
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Links Section */}
        <View style={styles.quickLinksSection}>
          <Text style={[styles.sectionTitle, theme.text]}>Tez havolalar</Text>
          <View style={styles.quickLinksGrid}>
            <TouchableOpacity style={[styles.quickLinkCard, theme.quickLinkCard]} onPress={() => Linking.openURL('https://avtotestlar.uz')}>
              <MaterialCommunityIcons name="file-document" size={28} color="#ff9800" />
              <Text style={[styles.quickLinkText, theme.text]}>Yo'l qoidalari</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.quickLinkCard, theme.quickLinkCard]} onPress={() => Linking.openURL('https://avtotestlar.uz')}>
              <MaterialCommunityIcons name="video-outline" size={28} color="#e91e63" />
              <Text style={[styles.quickLinkText, theme.text]}>Video darslar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.quickLinkCard, theme.quickLinkCard]} onPress={() => Linking.openURL('https://t.me/avtotestu_ad')}>
              <MaterialCommunityIcons name="frequently-asked-questions" size={28} color="#9c27b0" />
              <Text style={[styles.quickLinkText, theme.text]}>Savol-javob</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.quickLinkCard, theme.quickLinkCard]} onPress={() => Linking.openURL('https://t.me/avtotestu_ad')}>
              <MaterialCommunityIcons name="phone" size={28} color="#00bcd4" />
              <Text style={[styles.quickLinkText, theme.text]}>Bog'lanish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f8ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1d3d',
  },
  menuBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Hero Section
  heroCard: {
    margin: 20,
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 32,
  },
  heroSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Actions Section
  actionsSection: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  mainActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#4A90E2',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryIconBg: {
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  secondaryText: {
    color: '#1a1d3d',
  },
  secondarySubtext: {
    color: '#64748b',
  },

  // Statistics Section
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },

  // Tips Section
  tipsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 12,
  },
  tipIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 13,
    lineHeight: 18,
  },

  // Quick Links Section
  quickLinksSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickLinkCard: {
    width: (width - 52) / 2,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  quickLinkText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

const lightStyles = {
  container: { backgroundColor: '#f8f9fa' } as any,
  text: { color: '#1a1d3d' } as any,
  subText: { color: '#64748b' } as any,
  header: { backgroundColor: '#fff' } as any,
  heroCard: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 } as any,
  heroTitle: { color: '#1a1d3d' } as any,
  heroSubtitle: { color: '#64748b' } as any,
  statCard: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 } as any,
  tipCard: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 } as any,
  quickLinkCard: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 } as any,
};

const darkStyles = {
  container: { backgroundColor: '#0f1419' } as any,
  text: { color: '#fff' } as any,
  subText: { color: '#94a3b8' } as any,
  header: { backgroundColor: '#1a1d3d', borderBottomColor: 'rgba(255,255,255,0.1)' } as any,
  heroCard: { backgroundColor: '#1a1d3d' } as any,
  heroTitle: { color: '#fff' } as any,
  heroSubtitle: { color: '#94a3b8' } as any,
  statCard: { backgroundColor: '#1a1d3d' } as any,
  tipCard: { backgroundColor: '#1a1d3d' } as any,
  quickLinkCard: { backgroundColor: '#1a1d3d' } as any,
};