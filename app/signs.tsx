import { IMAGE_MAP as signImages } from '@/utils/signImages';
import { signsData } from '@/utils/signsData';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSettings } from '../src/context/SettingsContext';

// ==================== TYPES ====================
export interface Sign {
  id: string;
  code: string;
  name: string;
  fullName: string;
  category: string;
  imageName: string;
}

interface CategoryData {
  title: string;
  count: number;
  signs: Sign[];
}

interface RenderItem {
  type: 'hero' | 'search' | 'category-header' | 'sign-row' | 'empty';
  data?: Sign[];
  categoryTitle?: string;
  category?: CategoryData;
}

// ==================== COMPONENT ====================
const RoadSigns = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSign, setSelectedSign] = useState<Sign | null>(null);
  const { dark } = useSettings();

  // ── Categorize ──────────────────────────────────────────────────────────
  const categorizedSigns: CategoryData[] = useMemo(() => {
    const map: Record<string, Sign[]> = {};
    signsData.forEach((sign) => {
      (map[sign.category] ??= []).push(sign);
    });
    return Object.entries(map).map(([title, signs]) => ({
      title,
      count: signs.length,
      signs,
    }));
  }, []);

  // ── Filter ──────────────────────────────────────────────────────────────
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categorizedSigns;
    const q = searchQuery.toLowerCase();
    return categorizedSigns
      .map((cat) => ({
        ...cat,
        signs: cat.signs.filter(
          (s) =>
            s.code.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            s.fullName.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.signs.length > 0);
  }, [searchQuery, categorizedSigns]);

  // ── Build flat list data ────────────────────────────────────────────────
  const listData = useMemo((): RenderItem[] => {
    const items: RenderItem[] = [];

    // Hero section
    items.push({ type: 'hero' });

    // Search section
    items.push({ type: 'search' });

    // Check if we have results
    if (filteredCategories.length === 0) {
      items.push({ type: 'empty' });
      return items;
    }

    // Add categories with signs
    filteredCategories.forEach((category) => {
      // Category header
      items.push({
        type: 'category-header',
        categoryTitle: category.title,
        category,
      });

      // Group signs into rows of 3 for 3-column grid
      const signs = category.signs;
      for (let i = 0; i < signs.length; i += 3) {
        const row = signs.slice(i, i + 3);
        items.push({
          type: 'sign-row',
          data: row,
          categoryTitle: category.title,
        });
      }
    });

    return items;
  }, [filteredCategories]);

  // ── Theme helpers ───────────────────────────────────────────────────────
  const t = dark ? darkTheme : lightTheme;

  // ── Category icon helper ────────────────────────────────────────────────
  const getCategoryIcon = (title: string): string => {
    switch (title) {
      case 'Ogohlantiruvchi':
        return 'alert';
      case 'Ustunlik':
        return 'priority-high';
      case 'Taqiqlovchi':
        return 'cancel';
      case 'Buyruq':
        return 'arrow-decision';
      case 'Maxsus buyruq':
        return 'arrow-decision-auto';
      case 'Axborot':
        return 'information';
      case 'Xizmat':
        return 'tools';
      default:
        return 'sign-direction';
    }
  };

  // ── Render functions ────────────────────────────────────────────────────
  const renderHero = () => (
    <View style={styles.heroOuter}>
      <View style={[styles.hero, { backgroundColor: t.headerBg }]}>
        <View style={styles.heroWrapper}>
          <View style={styles.heroIconContainer}>
            <View style={styles.heroIconBg}>
              <MaterialCommunityIcons name="traffic-light" size={32} color="#fff" />
            </View>
          </View>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroTitle}>Yo'l belgilari</Text>
            <View style={styles.heroInfoRow}>
              <View style={styles.heroCountBadge}>
                <Text style={styles.heroCountText}>269 ta belgi</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroYearBadge}>
                <Text style={styles.heroYearText}>2025</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSearch = () => (
    <View style={styles.searchRow}>
      <View
        style={[styles.searchBox, { backgroundColor: t.card, ...shadowSmall }]}
      >
        <Ionicons name="search" size={18} color={t.muted} />
        <TextInput
          style={[styles.searchInput, { color: t.text }]}
          placeholder="Kod yoki nom qidiring..."
          placeholderTextColor={t.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            activeOpacity={0.5}
          >
            <Ionicons name="close-circle" size={18} color={t.muted} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderCategoryHeader = (category: CategoryData) => (
    <View style={[styles.catHeader, { backgroundColor: t.card }, shadowSmall]}>
      <View style={styles.catLeft}>
        <View
          style={[
            styles.catIconWrap,
            { backgroundColor: dark ? t.iconBg : '#e8f1fd' },
          ]}
        >
          <MaterialCommunityIcons
            name={getCategoryIcon(category.title) as any}
            size={18}
            color={t.accent}
          />
        </View>
        <Text style={[styles.catTitle, { color: t.text }]}>
          {category.title}
        </Text>
      </View>
      <View style={[styles.catBadge, { backgroundColor: t.accent }]}>
        <Text style={styles.catBadgeText}>{category.count}</Text>
      </View>
    </View>
  );

  const renderSignRow = (signs: Sign[]) => (
    <View style={styles.signRow}>
      {signs.map((sign) => (
        <TouchableOpacity
          key={sign.id}
          style={[styles.card, { backgroundColor: t.card }, shadowSmall]}
          onPress={() => setSelectedSign(sign)}
          activeOpacity={0.75}
        >
          {/* Image box with downsample for performance */}
          <View style={[styles.imgBox, { backgroundColor: t.imgBg }]}>
            <Image
              source={signImages[sign.imageName]}
              style={styles.img}
              contentFit="contain"
              cachePolicy="memory-disk"
              transition={200}
              {...({ downsample: 50 } as any)}
            />
          </View>

          {/* Code + short name row */}
          <View style={styles.infoRow}>
            <Text
              style={[styles.cardCode, { color: t.accent }]}
              numberOfLines={1}
            >
              {sign.code}
            </Text>
            <Text
              style={[styles.cardName, { color: t.secondary }]}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {sign.name}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
      {/* Add spacers if row has less than 3 items */}
      {signs.length === 2 && <View style={styles.cardSpacer} />}
      {signs.length === 1 && (
        <>
          <View style={styles.cardSpacer} />
          <View style={styles.cardSpacer} />
        </>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <MaterialCommunityIcons name="text-search" size={56} color={t.muted} />
      <Text style={[styles.emptyTitle, { color: t.muted }]}>
        Hech qanday belgi topilmadi
      </Text>
      <Text style={[styles.emptySub, { color: t.mutedLight }]}>
        Boshqa kalit so'zlar bilan qidiring
      </Text>
    </View>
  );

  // ── FlashList render item ───────────────────────────────────────────────
  const renderItem = ({ item }: { item: RenderItem }) => {
    switch (item.type) {
      case 'hero':
        return renderHero();
      case 'search':
        return renderSearch();
      case 'category-header':
        return (
          <View style={styles.categorySection}>
            {renderCategoryHeader(item.category!)}
          </View>
        );
      case 'sign-row':
        return renderSignRow(item.data!);
      case 'empty':
        return renderEmpty();
      default:
        return null;
    }
  };

  const getItemType = (item: RenderItem) => {
    return item.type;
  };

  // ─────────────────────── RENDER ──────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar
        barStyle={dark ? 'light-content' : 'dark-content'}
        backgroundColor={t.headerBg}
      />

      {/* ── Header ────────────────────────────────────────────────────── */}
      <View style={[styles.header, { backgroundColor: t.headerBg }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.6}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yo'l belgilari</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* ── FlashList for performance ─────────────────────────────────── */}
      <FlashList
        data={listData}
        renderItem={renderItem}
        getItemType={getItemType}
        {...({ estimatedItemSize: 120 } as any)}
        removeClippedSubviews={true}
        keyExtractor={(item: RenderItem, index: number) => `${item.type}-${index}`}
        contentContainerStyle={styles.flashListContent}
        showsVerticalScrollIndicator={false}
        drawDistance={500}
      />

      {/* ── Modal (detail view) ────────────────────────────────────────── */}
      <Modal
        visible={!!selectedSign}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedSign(null)}
      >
        <View style={styles.overlay}>
          <View
            style={[styles.modal, { backgroundColor: t.card }, shadowLarge]}
          >
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: t.closeBg }]}
              onPress={() => setSelectedSign(null)}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={22} color={t.muted} />
            </TouchableOpacity>

            {selectedSign && (
              <>
                {/* Large image with higher downsample for modal */}
                <View style={[styles.modalImgBox, { backgroundColor: t.imgBg }]}>
                  <Image
                    source={signImages[selectedSign.imageName]}
                    style={styles.modalImg}
                    contentFit="contain"
                    cachePolicy="memory-disk"
                    transition={200}
                    {...({ downsample: 80 } as any)}
                  />
                </View>

                {/* Code badge */}
                <View
                  style={[
                    styles.modalCodeBadge,
                    { backgroundColor: t.accent },
                  ]}
                >
                  <Text style={styles.modalCodeText}>{selectedSign.code}</Text>
                </View>

                {/* Full name */}
                <Text style={[styles.modalFullName, { color: t.text }]}>
                  {selectedSign.fullName}
                </Text>

                {/* Category tag */}
                <View
                  style={[
                    styles.modalCatTag,
                    { backgroundColor: dark ? t.iconBg : '#f1f5f9' },
                  ]}
                >
                  <Text style={[styles.modalCatText, { color: t.muted }]}>
                    {selectedSign.category}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// ==================== THEME TOKENS ====================
const lightTheme = {
  bg: '#f0f4f8',
  card: '#ffffff',
  headerBg: '#3a7bd5',
  accent: '#3a7bd5',
  text: '#1e293b',
  secondary: '#475569',
  muted: '#64748b',
  mutedLight: '#94a3b8',
  imgBg: '#f1f5f9',
  iconBg: '#e8f1fd',
  closeBg: '#f1f5f9',
};

const darkTheme = {
  bg: '#0a0f1a',
  card: '#131c2e',
  headerBg: '#1a2540',
  accent: '#5b9aef',
  text: '#e2e8f0',
  secondary: '#94a3b8',
  muted: '#64748b',
  mutedLight: '#475569',
  imgBg: '#1e2a42',
  iconBg: '#1e2a42',
  closeBg: '#1e2a42',
};

// ==================== SHARED SHADOWS ====================
const shadowSmall =
  Platform.OS === 'ios'
    ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      }
    : { elevation: 2 };

const shadowLarge =
  Platform.OS === 'ios'
    ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      }
    : { elevation: 8 };

// ==================== STYLES ====================
const styles = StyleSheet.create({
  // Root
  root: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    paddingTop:
      Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 8 : 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  headerSpacer: { width: 40 },

  // FlashList content
  flashListContent: {
    paddingHorizontal: 16,
    paddingBottom: 48,
  },

  // Hero
  heroOuter: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  hero: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },
  heroWrapper: {
    alignItems: 'center',
  },
  heroIconContainer: {
    marginBottom: 16,
  },
  heroIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroTextContainer: {
    alignItems: 'center',
  },
  heroTitle: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: '#fff', 
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  heroInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCountBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroCountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  heroDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 12,
  },
  heroYearBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroYearText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },

  // Search
  searchRow: {
    width: '100%',
    marginTop: 0,
    marginBottom: 20,
    paddingHorizontal: 0,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
    marginRight: 6,
  },

  // Category
  categorySection: {
    width: '100%',
    marginBottom: 12,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  catLeft: { flexDirection: 'row', alignItems: 'center' },
  catIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  catTitle: { fontSize: 15, fontWeight: '700' },
  catBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  catBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  // Sign row (3-column grid)
  signRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
  },

  // Sign card
  card: {
    width: '31.5%',
    borderRadius: 10,
    padding: 6,
    alignItems: 'center',
  },
  cardSpacer: {
    width: '31.5%',
  },
  imgBox: {
    width: '100%',
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    marginBottom: 6,
  },
  img: { width: '100%', height: '100%' },

  infoRow: { width: '100%', alignItems: 'center' },
  cardCode: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
  cardName: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 12,
  },

  // Empty
  empty: {
    paddingVertical: 60,
    alignItems: 'center',
    width: '100%',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 14,
    marginBottom: 4,
  },
  emptySub: { fontSize: 13 },

  // Modal overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    borderRadius: 20,
    width: '100%',
    maxWidth: 380,
    padding: 28,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  modalImgBox: {
    width: 160,
    height: 160,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 18,
    padding: 12,
  },
  modalImg: { width: '100%', height: '100%' },
  modalCodeBadge: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 10,
  },
  modalCodeText: { fontSize: 17, fontWeight: '800', color: '#fff' },
  modalFullName: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 10,
  },
  modalCatTag: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  modalCatText: { fontSize: 12, fontWeight: '600' },
});

export default RoadSigns;