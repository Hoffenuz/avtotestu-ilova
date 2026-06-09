import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../src/context/SettingsContext';

const { width } = Dimensions.get('window');

export default function VariantsScreen() {
  const { dark } = useSettings();
  const theme = dark ? darkStyles : lightStyles;
  const iconColor = dark ? '#60A5FA' : '#2563EB'; // Dark mode uchun och ko'k, Light uchun to'q ko'k
  const circleColor = dark ? 'rgba(96, 165, 250, 0.1)' : 'rgba(37, 99, 235, 0.1)';

  return (
    <View style={[styles.container, theme.container]}>
      <View style={styles.content}>
        {/* Ikonka va uning orqasidagi aylana */}
        <View style={[styles.iconContainer, { backgroundColor: circleColor }]}>
          <Ionicons name="rocket-outline" size={64} color={iconColor} />
        </View>

        {/* Asosiy Sarlavha */}
        <Text style={[styles.title, theme.text]}>
          Tez Orada!
        </Text>

        {/* Tushuntirish matni */}
        <Text style={[styles.description, theme.subText]}>
          Ushbu bo'lim hozirda ishlab chiqish jarayonida. 
          Tez orada yangi va qiziqarli test variantlari qo'shiladi. 
          Yangilanishlarni kuting!
        </Text>

        {/* Qo'shimcha bezak elementlari (Pastki qismdagi info) */}
        <View style={[styles.infoCard, theme.card]}>
          <Ionicons name="construct-outline" size={24} color={dark ? '#9CA3AF' : '#6B7280'} />
          <Text style={[styles.infoText, theme.subText]}>
            Dasturchilarimiz qattiq ishlamoqda...
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
    paddingHorizontal: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 50,
    gap: 10,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

// Light Mode (Kunduzgi rejim) stillari
const lightStyles = StyleSheet.create({
  container: { backgroundColor: '#F8FAFC' }, // Juda och kulrang fon
  text: { color: '#0F172A' }, // To'q ko'k/qora
  subText: { color: '#64748B' }, // Kulrang matn
  card: { backgroundColor: '#E2E8F0' }, // Och kulrang kartochka foni
});

// Dark Mode (Tungi rejim) stillari
const darkStyles = StyleSheet.create({
  container: { backgroundColor: '#071028' }, // To'q ko'k fon
  text: { color: '#FFFFFF' }, // Oq matn
  subText: { color: '#94A3B8' }, // Och kulrang matn
  card: { backgroundColor: '#1E293B' }, // To'q kulrang kartochka foni
});