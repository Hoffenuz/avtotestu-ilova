import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  InteractionManager,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSettings } from '../src/context/SettingsContext';
import { IMAGE_MAP, getImageSource } from '../utils/signImages';

// ==================== TYPES ====================
export interface Sign {
  id: string;
  code: string;
  name: string;       // qisqa nom (grid kartada ko'rinadi)
  fullName: string;   // to'liq nom (modal da ko'rinadi)
  category: string;
  imageName: string;  // assets/belgilar/ ichidagi fayl nomi
}

interface CategoryData {
  title: string;
  count: number;
  signs: Sign[];
}

// ==================== SIGN DATA (HTML-dan olgan, 20 ta belgi) ====================
// Barcha rasmlar: assets/belgilar/<imageName> papkasida
export const signsData: Sign[] = [
    {
      id: '1',
      code: '1.1',
      name: "Shlagbaumli T/Y",
      fullName: "1.1 Shlagbaumli temir yo'l kesishmasi",
      category: 'Ogohlantiruvchi',
      imageName: 'a8caf81b9eeee75855b0131ead902470.webp'
    },
    {
      id: '2',
      code: '1.2',
      name: "Shlagbaumsiz T/Y",
      fullName: "1.2 Shlagbaumsiz temir yo’l kesishmasi",
      category: 'Ogohlantiruvchi',
      imageName: 'e83b727d9af45b28716a71c93d6074d5.webp'
    },
    {
      id: '3',
      code: '1.3',
      name: 'Diqqat "UZP"',
      fullName: '1.3. Diqqat "UZP"',
      category: 'Ogohlantiruvchi',
      imageName: '80b8391df4387c020926f01683b1aab6.webp'
    },
    {
      id: '4',
      code: '1.3.1',
      name: "Bir izli T/Y",
      fullName: "1.3.1 Bir izli temir yo’l",
      category: 'Ogohlantiruvchi',
      imageName: 'ebe823d34b7af01006e43750e938056d.webp'
    },
    {
      id: '5',
      code: '1.3.2',
      name: "Ko’p izli T/Y",
      fullName: "1.3.2 Ko’p izli temir yo’l",
      category: 'Ogohlantiruvchi',
      imageName: '586f5b40660520d788fb029af5b78f84.webp'
    },
    {
      id: '6',
      code: '1.4.1',
      name: "T/Y yaqinligi (1)",
      fullName: "1.4.1 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: '546dba3eb922f17c7dedde4c3ad1d9ff.webp'
    },
    {
      id: '7',
      code: '1.4.2',
      name: "T/Y yaqinligi (2)",
      fullName: "1.4.2 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: 'bc8f8547be20d4544f6593fa8b608bfe.webp'
    },
    {
      id: '8',
      code: '1.4.3',
      name: "T/Y yaqinligi (3)",
      fullName: "1.4.3 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: 'fa415321a4afbf525686dd5e9383d786.webp'
    },
    {
      id: '9',
      code: '1.4.4',
      name: "T/Y yaqinligi (4)",
      fullName: "1.4.4 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: '2b0b7f5fadeff1fa97bd2631773a8c0b.webp'
    },
    {
      id: '10',
      code: '1.4.5',
      name: "T/Y yaqinligi (5)",
      fullName: "1.4.5 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: '834198bb4620263bc12326c160e067c2.webp'
    },
    {
      id: '11',
      code: '1.4.6',
      name: "T/Y yaqinligi (6)",
      fullName: "1.4.6 Temir yo’l kesishmasining yaqinligi haqida ogohlantirish",
      category: 'Ogohlantiruvchi',
      imageName: 'a40d8b3056ec1c41ab3bc8b63659b5ce.webp'
    },
    {
      id: '12',
      code: '1.5',
      name: "Tramvay kesishuv",
      fullName: "1.5 Tramvay yo’li bilan kesishuv",
      category: 'Ogohlantiruvchi',
      imageName: 'f99f4262ec68a79fd72fe2d60938ed5e.webp'
    },
    {
      id: '13',
      code: '1.6',
      name: "Teng yo’llar",
      fullName: "1.6 Teng ahamiyatli yo’llar kesishuvi",
      category: 'Ogohlantiruvchi',
      imageName: 'f23606dbe3369a1351da77ecbd8b9c01.webp'
    },
    {
      id: '14',
      code: '1.7',
      name: "Aylanma kesishuv",
      fullName: "1.7 Aylanma harakatlanish bilan kesishuv",
      category: 'Ogohlantiruvchi',
      imageName: 'c1314181b59e575342e61ed95ff3fcef.webp'
    },
    {
      id: '15',
      code: '1.8',
      name: "Svetofor",
      fullName: "1.8 Svetofor tartibga soladi",
      category: 'Ogohlantiruvchi',
      imageName: '51f502cbd2f70dfdaa492969bd49e10b.webp'
    },
    {
      id: '16',
      code: '1.9',
      name: "Ko’tarma ko’prik",
      fullName: "1.9 Ko’tarma ko’prik",
      category: 'Ogohlantiruvchi',
      imageName: '6744e6eefc43a73926d39931a44efb42.webp'
    },
    {
      id: '17',
      code: '1.10',
      name: "Sohilga chiqish",
      fullName: "1.10 Sohilga chiqish",
      category: 'Ogohlantiruvchi',
      imageName: '6fe4a1e22515c6e14dca99afec2b752d.webp'
    },
    {
      id: '18',
      code: '1.11.1',
      name: "Xavfli burilish (o'ng)",
      fullName: "1.11.1 Xavfli burilish",
      category: 'Ogohlantiruvchi',
      imageName: '6a3a8414f98723a65fc87ce1803a7796.webp'
    },
    {
      id: '19',
      code: '1.11.2',
      name: "Xavfli burilish (chap)",
      fullName: "1.11.2 Xavfli burilish",
      category: 'Ogohlantiruvchi',
      imageName: '77896ea86da4cc353f60ede6908340cd.webp'
    },
    {
      id: '20',
      code: '1.12.1',
      name: "Xavfli burilishlar (o'ng)",
      fullName: "1.12.1 Xavfli burilishlar",
      category: 'Ogohlantiruvchi',
      imageName: 'b3320d03b55fcd62b1d9764df1685339.webp'
    },
    {
      id: '21',
      code: '1.12.2',
      name: "Xavfli burilishlar (chap)",
      fullName: "1.12.2 Xavfli burilishlar",
      category: 'Ogohlantiruvchi',
      imageName: 'a3e14a14d45d40fe870b9b6079be1c04.webp'
    },
    {
      id: '22',
      code: '1.13',
      name: "Tik nishablik",
      fullName: "1.13 Tik nishablik",
      category: 'Ogohlantiruvchi',
      imageName: '3fa40fa664a273648d765b8264e52b5c.webp'
    },
    {
      id: '23',
      code: '1.14',
      name: "Tik balandlik",
      fullName: "1.14 Tik balandlik",
      category: 'Ogohlantiruvchi',
      imageName: '475ce8fa28942575c1e1404a2d773ff2.webp'
    },
    {
      id: '24',
      code: '1.15',
      name: "Sirpanchiq yo’l",
      fullName: "1.15 Sirpanchiq yo’l",
      category: 'Ogohlantiruvchi',
      imageName: 'd4f511d4f579c77de8cdacf4cfc152bb.webp'
    },
    {
      id: '25',
      code: '1.16',
      name: "Notekis yo’l",
      fullName: "1.16 Notekis yo’l",
      category: 'Ogohlantiruvchi',
      imageName: '8c8cad81a9c5efcbef38ca8afe375275.webp'
    },
    {
      id: '26',
      code: '1.17',
      name: "Tosh otilishi",
      fullName: "1.17 Tosh otilish xavfi",
      category: 'Ogohlantiruvchi',
      imageName: 'd477c601327c81ff1cfc0271fe6fbca4.webp'
    },
    {
      id: '27',
      code: '1.18.1',
      name: "Yo’l torayishi",
      fullName: "1.18.1 Yo’lning torayishi",
      category: 'Ogohlantiruvchi',
      imageName: '78cb48b16e831406507b4ec05e432a2f.webp'
    },
    {
      id: '28',
      code: '1.18.2',
      name: "Yo’l torayishi (o'ng)",
      fullName: "1.18.2 Yo’lning torayishi",
      category: 'Ogohlantiruvchi',
      imageName: 'c869672cba84d6bcfad97406925e10ea.webp'
    },
    {
      id: '29',
      code: '1.18.3',
      name: "Yo’l torayishi (chap)",
      fullName: "1.18.3Yo’lning torayishi",
      category: 'Ogohlantiruvchi',
      imageName: '984c9999a26162645d2d3fa4566d7e98.webp'
    },
    {
      id: '30',
      code: '1.19',
      name: "Ikki tomonlama yo'l",
      fullName: "1.19 Ikki tomonlama harakatlanish",
      category: 'Ogohlantiruvchi',
      imageName: 'c32aa75e2f2e33c313afe4feb3f86195.webp'
    },
    {
      id: '31',
      code: '1.20',
      name: "Piyodalar o’tish joyi",
      fullName: "1.20 Piyodalar o’tish joyi",
      category: 'Ogohlantiruvchi',
      imageName: 'e6fcea8ed20a3f1aebaffa7517c0a1d2.webp'
    },
    {
      id: '32',
      code: '1.21',
      name: "Bolalar",
      fullName: "1.21 Bolalar",
      category: 'Ogohlantiruvchi',
      imageName: 'c6335fc95c5da31d0e73feda98987326.webp'
    },
    {
      id: '33',
      code: '1.22',
      name: "Veloyo’lak kesishuvi",
      fullName: "1.22 Velosiped yo’lkasi bilan kesishuv",
      category: 'Ogohlantiruvchi',
      imageName: '75db9cf5eb8ecbe1fd0607c2fff944a2.webp'
    },
    {
      id: '34',
      code: '1.23',
      name: "Ta’mirlash ishlari",
      fullName: "1.23 Ta’mirlash ishlari",
      category: 'Ogohlantiruvchi',
      imageName: '6c2d637625e1da0415e9d33a3cd15533.webp'
    },
    {
      id: '35',
      code: '1.24',
      name: "Mol haydab o’tish",
      fullName: "1.24 Mol haydab o’tish",
      category: 'Ogohlantiruvchi',
      imageName: 'd7f21ef20287bed9d36c7d75e1d5b79f.webp'
    },
    {
      id: '36',
      code: '1.25',
      name: "Yovvoyi hayvonlar",
      fullName: "1.25 Yovvoyi hayvonlar",
      category: 'Ogohlantiruvchi',
      imageName: '63ad8057ae1de8a130ef5ca252add9e4.webp'
    },
    {
      id: '37',
      code: '1.26',
      name: "Toshlar tushishi",
      fullName: "1.26 Toshlar tushishi",
      category: 'Ogohlantiruvchi',
      imageName: 'bbb241133dc8470e6648efbaa4b9b8cc.webp'
    },
    {
      id: '38',
      code: '1.27',
      name: "Yonlama shamol",
      fullName: "1.27 Yonlama shamol",
      category: 'Ogohlantiruvchi',
      imageName: 'c2d4d10d4a6f44006ee79bfe5c28a549.webp'
    },
    {
      id: '39',
      code: '1.28',
      name: "Pastlab uchish",
      fullName: "1.28 Pastlab uchuvchi samolyotlar",
      category: 'Ogohlantiruvchi',
      imageName: '27004a8f064cd6a9580e8d1b9a9a3e80.webp'
    },
    {
      id: '40',
      code: '1.29',
      name: "Tonnel",
      fullName: "1.29 Tonnel",
      category: 'Ogohlantiruvchi',
      imageName: 'b3279666e83799c66f6b8bcf7350a26c.webp'
    },
    {
      id: '41',
      code: '1.30',
      name: "Boshqa xavf",
      fullName: "1.30 Boshqa xavf-xatar",
      category: 'Ogohlantiruvchi',
      imageName: '6e044eb4c65fd2cc1ac86f1add7e7a10.webp'
    },
    {
      id: '42',
      code: '1.31',
      name: "Sun'iy notekislik",
      fullName: "1.31 Sun'iy yo'l notekisliklari",
      category: 'Ogohlantiruvchi',
      imageName: '7f642fdc08febbb9acdabe97010fc33a.webp'
    },
    {
      id: '43',
      code: '1.31.1',
      name: "Burilish (o'ng)",
      fullName: "1.31.1 Burilishning yo’nalishi",
      category: 'Ogohlantiruvchi',
      imageName: '16ef147c04b1efca255291fe74ca61b7.webp'
    },
    {
      id: '44',
      code: '1.31.2',
      name: "Burilish (chap)",
      fullName: "1.31.2 Burilishning yo’nalishi",
      category: 'Ogohlantiruvchi',
      imageName: '593cd4c651b191ce9babe56e381a97e0.webp'
    },
    {
      id: '45',
      code: '1.31.3',
      name: "Burilish yo’nalishi",
      fullName: "1.31.3 Burilishning yo’nalishi",
      category: 'Ogohlantiruvchi',
      imageName: 'ed52d0c9310caed44750df77497c7413.webp'
    },
    {
      id: '46',
      code: '1.32',
      name: "Tirbandlik",
      fullName: "1.32 Tirbandlik",
      category: 'Ogohlantiruvchi',
      imageName: '652fe11a16ae7fd2491b1a7589d28773.webp'
    },
  
    // --- Imtiyozli belgilar ---
    {
      id: '47',
      code: '2.1',
      name: "Asosiy yo’l",
      fullName: "2.1. Asosiy yo’l",
      category: 'Imtiyozli',
      imageName: 'af19556297023cbecc8f964b11c62bf1.webp'
    },
    {
      id: '48',
      code: '2.2',
      name: "Asosiy yo’lning oxiri",
      fullName: "2.2. Asosiy yo’lning oxiri",
      category: 'Imtiyozli',
      imageName: '3c4a19cf6f5cab3089bcf4cf26cf7b75.webp'
    },
    {
      id: '49',
      code: '2.3.1',
      name: "Ikkinchi darajali yo’l",
      fullName: "2.3.1. Ikkinchi darajali yo’l bilan kesishuv",
      category: 'Imtiyozli',
      imageName: '067ec4c9384f29bf10ce2e57ddae8aaa.webp'
    },
    {
      id: '50',
      code: '2.3.2',
      name: "Tutashuv o’ngdan",
      fullName: "2.3.2 – tutashuv o’ngdan",
      category: 'Imtiyozli',
      imageName: 'b96402005ae7dda06667166c5361217c.webp'
    },
    {
      id: '51',
      code: '2.3.3',
      name: "Tutashuv chapdan",
      fullName: "2.3.3 – tutashuv chapdan",
      category: 'Imtiyozli',
      imageName: '8150dc2d380518ebe1ec01103b7f75f8.webp'
    },
    {
      id: '52',
      code: '2.4',
      name: "Yo’l bering",
      fullName: "2.4 Yo’l bering",
      category: 'Imtiyozli',
      imageName: 'b8f8cfa8ec28abff0208eecf130b1df2.webp'
    },
    {
      id: '53',
      code: '2.5',
      name: "STOP (To'xtamasdan taqiq)",
      fullName: "2.5 To’xtamasdan harakatlanish taqiqlangan",
      category: 'Imtiyozli',
      imageName: '0e37af0ce40967f045f243d800743850.webp'
    },
    {
      id: '54',
      code: '2.6',
      name: "Ro’para ustunlik",
      fullName: "2.6 Ro’para harakatlanishning ustunligi",
      category: 'Imtiyozli',
      imageName: 'd65a3509fbf588adcdb715f98b4ea5ad.webp'
    },
    {
      id: '55',
      code: '2.7',
      name: "Ro’para imtiyoz",
      fullName: "2.7 Ro’paradagi harakatlanishga nisbatan imtiyoz",
      category: 'Imtiyozli',
      imageName: '63148eca2345abd5eb1c047ac4b0fb51.webp'
    },
  
    // --- Taqiqlovchi belgilar ---
    {
      id: '56',
      code: '3.1',
      name: "Kirish ta'qiqlangan",
      fullName: "3.1 Kirish ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'bc0128ccfc6b5e65be5f7f7fa4c6652e.webp'
    },
    {
      id: '57',
      code: '3.2',
      name: "Harakatlanish ta'qiqlangan",
      fullName: "3.2. Harakatlanish ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: '14d3662dd3036887c0498a2613ca1893.webp'
    },
    {
      id: '58',
      code: '3.3',
      name: "Mexanik transport taqiq",
      fullName: "3.3. Mexanik transport vositalarining harakatlanishi taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'a53843ab33763616bf96d216933ef0f5.webp'
    },
    {
      id: '59',
      code: '3.4',
      name: "Yuk avto taqiq",
      fullName: "3.4. Yuk avtomobillarining harakatlanishi taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'b3bb92e4d6491abc968b3b882f13800d.webp'
    },
    {
      id: '60',
      code: '3.5',
      name: "Mototsikl taqiq",
      fullName: "3.5. Mototsikllar harakatlanishi taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'f4e966e243626a53b17af3da9539c633.webp'
    },
    {
      id: '61',
      code: '3.6',
      name: "Traktor taqiq",
      fullName: "3.6 Traktorlar harakatlanishi taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: '49bb1b7776d8651d2156bc47c0413eec.webp'
    },
    {
      id: '62',
      code: '3.7',
      name: "Tirkama taqiq",
      fullName: "3.7 Tirkama bilan harakatlanish taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'c5c8eb93719ea2cc1d2d76686dc70089.webp'
    },
    {
      id: '63',
      code: '3.8',
      name: "Ot-arava taqiq",
      fullName: "3.8 Ot-arava harakatlanishi taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'efd87c0c7edccadae2ffd30b7abbb861.webp'
    },
    {
      id: '64',
      code: '3.9',
      name: "Velosiped taqiq",
      fullName: "3.9 Velosipedda harakatlanish ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: '372acb948e6387606672606f013958d9.webp'
    },
    {
      id: '65',
      code: '3.10',
      name: "Piyoda taqiq",
      fullName: "3.10 Piyodalarning harakatlanishi ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: '7294235c1347b3a8e51e02053441cf1d.webp'
    },
    {
      id: '66',
      code: '3.11',
      name: "Vazn cheklovi",
      fullName: "3.11 Vazn cheklangan",
      category: "Ta'qiqlovchi",
      imageName: '8d94749fee94e5e59bb9ac880222ad2a.webp'
    },
    {
      id: '67',
      code: '3.12',
      name: "O‘qqa tushadigan og‘irlik",
      fullName: "3.12 O‘qqa tushadigan og‘irlik cheklangan",
      category: "Ta'qiqlovchi",
      imageName: 'ec20ee9025fdcb5763729f70374d36a4.webp'
    },
    {
      id: '68',
      code: '3.13',
      name: "Balandlik cheklovi",
      fullName: "3.13 Cheklangan balandlik",
      category: "Ta'qiqlovchi",
      imageName: '79a0dad6a45c0f08c9a74da1f091289a.webp'
    },
    {
      id: '69',
      code: '3.14',
      name: "Kenglik cheklovi",
      fullName: "3.14 Cheklangan kenglik",
      category: "Ta'qiqlovchi",
      imageName: '211fcda3ada02abdc4b7d1addcdbc1a5.webp'
    },
    {
      id: '70',
      code: '3.15',
      name: "Uzunlik cheklovi",
      fullName: "3.15 Cheklangan uzunlik",
      category: "Ta'qiqlovchi",
      imageName: '2ad5d845bdc33387406a5c5de73ae155.webp'
    },
    {
      id: '71',
      code: '3.16',
      name: "Eng kam oraliq",
      fullName: "3.16 Eng kam oraliq",
      category: "Ta'qiqlovchi",
      imageName: '1e75cfbabd92864006544047b3d74abb.webp'
    },
    {
      id: '72',
      code: '3.17.1',
      name: "Bojxona",
      fullName: "3.17.1 Bojxona",
      category: "Ta'qiqlovchi",
      imageName: 'd8f277c73ba9efd46f69ba1e6ae01648.webp'
    },
    {
      id: '73',
      code: '3.17.2',
      name: "Xavf-xatar",
      fullName: "3.17.2 Xavf-xatar",
      category: "Ta'qiqlovchi",
      imageName: '145f7caaff1657354092ef6576f3abd0.webp'
    },
    {
      id: '74',
      code: '3.18.1',
      name: "O’ngga burilish taqiq",
      fullName: "3.18.1 O’ngga burilish ta'qiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: 'e31c8892a50fcf4932e646c57b3a7785.webp'
    },
    {
      id: '75',
      code: '3.18.2',
      name: "Chapga burilish taqiq",
      fullName: "3.18.2 Chapga burilish taqiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: '0fb97281067cc1ae7a3d76fb22c63fca.webp'
    },
    {
      id: '76',
      code: '3.19',
      name: "Qayrilish ta'qiqlanadi",
      fullName: "3.19. Qayrilish ta'qiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: '94b5b1d4ee812b9370fce53c110b2a7f.webp'
    },
    {
      id: '77',
      code: '3.20',
      name: "Quvib o’tish taqiq",
      fullName: "3.20 Quvib o’tish taqiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: 'fe429857f2fb9e95498f16972158ca73.webp'
    },
    {
      id: '78',
      code: '3.21',
      name: "Quvib o’tish taqiq oxiri",
      fullName: "3.21 Quvib o’tish ta'qiqlangan hududning oxiri",
      category: "Ta'qiqlovchi",
      imageName: 'fe85ee2f4f86f92eb4bdb23651449f69.webp'
    },
    {
      id: '79',
      code: '3.22',
      name: "Yuk avtoda quvib o’tish taqiq",
      fullName: "3.22 Yuk avtomobillarida quvib o’tish taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'f83506ea4b598e1bb01243fbedab2f7d.webp'
    },
    {
      id: '80',
      code: '3.23',
      name: "Yuk avto quvib o'tish taqiq oxiri",
      fullName: "3.23 Yuk avtommobillarida quvib o’tish taqiqlangan hududning oxiri",
      category: "Ta'qiqlovchi",
      imageName: '36eda1b3b795a005d220abb2d7a1ab95.webp'
    },
    {
      id: '81',
      code: '3.24',
      name: "Tezlik cheklovi",
      fullName: "3.24 Yuqori tezlik cheklangan",
      category: "Ta'qiqlovchi",
      imageName: '0bf7b8ee40de51f674a5973145ebc5f7.webp'
    },
    {
      id: '82',
      code: '3.25',
      name: "Tezlik cheklovi oxiri",
      fullName: "3.25 Yuqori tezlik cheklangan hududning oxiri",
      category: "Ta'qiqlovchi",
      imageName: 'd4d248dfd6e88f3e38d380b99489aa0d.webp'
    },
    {
      id: '83',
      code: '3.26',
      name: "Signal chalish taqiq",
      fullName: "3.26 Tovuch moslamalaridan foydalanish ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'd385e5891dd3be865bbf25e12231b259.webp'
    },
    {
      id: '84',
      code: '3.27',
      name: "To’xtash taqiqlangan",
      fullName: "3.27 To’xtash taqiqlangan",
      category: "Ta'qiqlovchi",
      imageName: 'e734905ba1e43ec0bcf024c02adbd25f.webp'
    },
    {
      id: '85',
      code: '3.28',
      name: "To’xtab turish taqiqlangan",
      fullName: "3.28 To’xtab turish ta'qiqlangan",
      category: "Ta'qiqlovchi",
      imageName: '2ab1449751905e44ff51b6ef77286f40.webp'
    },
    {
      id: '86',
      code: '3.29',
      name: "Toq kunlar to’xtab turish taqiq",
      fullName: "3.29 Oyning toq kunlarida to’xtab turish taqiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: '5649c0b024a685830a8f0939f5cad016.webp'
    },
    {
      id: '87',
      code: '3.30',
      name: "Juft kunlar to’xtab turish taqiq",
      fullName: "3.30 Oyning juft kunlarida to’xtab turish taqiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: 'f453580dada8e416bfd494fce89f3d2c.webp'
    },
    {
      id: '88',
      code: '3.31',
      name: "Barcha cheklovlar oxiri",
      fullName: "3.31 Barcha cheklovlarning oxiri",
      category: "Ta'qiqlovchi",
      imageName: '17059de17511ae559596dc96fb9e7675.webp'
    },
    {
      id: '89',
      code: '3.32',
      name: "Xavfli yuk transport taqiq",
      fullName: "3.32 Xavfli yuklarga ega transport vositalarining harakati ta'qiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: 'aeffdb44174e2461a75c1cc9223e903c.webp'
    },
    {
      id: '90',
      code: '3.33',
      name: "Portlovchi yuk taqiq",
      fullName: "3.33 Portlovchi va yonuvchan yuklarga ega transport vositalarining harakatlanishi ta'qiqlanadi",
      category: "Ta'qiqlovchi",
      imageName: 'ef269f7aa275c0231e8277cae522664b.webp'
    },
  
    // --- Buyuruvchi belgilar ---
    {
      id: '91',
      code: '4.1.1',
      name: "Harakatlanish to’g’riga",
      fullName: "4.1.1 Harakatlanish to’g’riga",
      category: 'Buyuruvchi',
      imageName: '4c8df6d372201036595056fc6710322e.webp'
    },
    {
      id: '92',
      code: '4.1.2',
      name: "Harakatlanish o’ngga",
      fullName: "4.1.2 Harakatlanish o’ngga",
      category: 'Buyuruvchi',
      imageName: '8a7a931694689f9f61fcca81918ae309.webp'
    },
    {
      id: '93',
      code: '4.1.3',
      name: "Harakatlanish chapga",
      fullName: "4.1.3 Harakatlanish chapga",
      category: 'Buyuruvchi',
      imageName: '86c7e024f6c58c1bded86eaf5229d979.webp'
    },
    {
      id: '94',
      code: '4.1.4',
      name: "To’g’riga yoki o’ngga",
      fullName: "4.1.4 Harakatlanish to’g’riga yoki o’ngga",
      category: 'Buyuruvchi',
      imageName: 'd0fa9daa28528a3587936c9096223948.webp'
    },
    {
      id: '95',
      code: '4.1.5',
      name: "To’g’riga yoki chapga",
      fullName: "4.1.5 Harakatlanish to’g’riga yoki chapga",
      category: 'Buyuruvchi',
      imageName: 'b424e0cd4b73976316fdf1a8932091d4.webp'
    },
    {
      id: '96',
      code: '4.1.6',
      name: "O’ngga yoki chapga",
      fullName: "4.1.6 Harakatlanish o’ngga yoki chapga",
      category: 'Buyuruvchi',
      imageName: '342edc74e298a60894b6579b06c3d3c7.webp'
    },
    {
      id: '97',
      code: '4.2.1',
      name: "To’siqni o’ngdan o'tish",
      fullName: "4.2.1 To’siqni o’ngdan chetlab o’tish",
      category: 'Buyuruvchi',
      imageName: 'a3eb9bcd80a7b6aca946787b6a6586ac.webp'
    },
    {
      id: '98',
      code: '4.2.2',
      name: "To’siqni chapdan o'tish",
      fullName: "4.2.2 To’siqni chapdan chetlab o’tish",
      category: 'Buyuruvchi',
      imageName: 'f18205c959d15a8febb7b84c5533e6be.webp'
    },
    {
      id: '99',
      code: '4.2.3',
      name: "To’siqni ikki tomondan o'tish",
      fullName: "4.2.3 To’siqni o’ngdan yoki chapdan chetlab o’tish",
      category: 'Buyuruvchi',
      imageName: '15162f5475521a379326a750b734989f.webp'
    },
    {
      id: '100',
      code: '4.3',
      name: "Aylanma harakatlanish",
      fullName: "4.3 Aylanma harakatlanish",
      category: 'Buyuruvchi',
      imageName: 'f31384162d4af93b417779aacc008fca.webp'
    },
    {
      id: '101',
      code: '4.4',
      name: "Yengil avtomobillar harakati",
      fullName: "4.4 Yengil avtomobillar harakatlanadi",
      category: 'Buyuruvchi',
      imageName: 'e8f631e7d188f9c9f55d8bdfc833f3c1.webp'
    },
    {
      id: '102',
      code: '4.5',
      name: "Velosiped yo’lkasi",
      fullName: "4.5 Velosiped yo’lkasi",
      category: 'Buyuruvchi',
      imageName: '57a603e46df425bff59a805934643724.webp'
    },
    {
      id: '103',
      code: '4.6',
      name: "Piyodalar yo’lkasi",
      fullName: "4.6 Piyodalar yo’lkasi",
      category: 'Buyuruvchi',
      imageName: '669265baf1c54d979e7f311f127f1181.webp'
    },
    {
      id: '104',
      code: '4.6.1',
      name: "Piyoda va veloyo'lak",
      fullName: "4.6.1 Piyoda va velosipedlar birgalikda harakatlanish yo'li",
      category: 'Buyuruvchi',
      imageName: '23b76430964595a76f04616feb3d8d88.webp'
    },
    {
      id: '105',
      code: '4.6.2',
      name: "Piyoda va veloyo'lak oxiri",
      fullName: "4.6.2 Piyoda va velosipedlar birgalikda harakatlanish yo'li oxiri",
      category: 'Buyuruvchi',
      imageName: 'a098be5c2c9c5d29197b46844e7b5687.webp'
    },
    {
      id: '106',
      code: '4.6.3',
      name: "Ajratilgan yo'lak",
      fullName: "4.6.3 Ajratilgan piyoda va velosiped harakatlanish yo'li",
      category: 'Buyuruvchi',
      imageName: 'cfae42144c19c0fcac0a2e97f1379e56.webp'
    },
    {
      id: '107',
      code: '4.6.4',
      name: "Ajratilgan yo'lak oxiri",
      fullName: "4.6.4 Ajratilgan piyoda va velosiped harakatlanish yo'li oxiri",
      category: 'Buyuruvchi',
      imageName: '63329ad861f3847ef2c38d7cc91f3c95.webp'
    },
    {
      id: '108',
      code: '4.6.5',
      name: "Ajratilgan yo'lak (2)",
      fullName: "4.6.5 Ajratilgan piyoda va velosiped harakatlanish yo'li",
      category: 'Buyuruvchi',
      imageName: '6b98ac33089244a7b9fa50d261b6e0a7.webp'
    },
    {
      id: '109',
      code: '4.6.6',
      name: "Ajratilgan yo'lak oxiri (2)",
      fullName: "4.6.6 Ajratilgan piyoda va velosiped harakatlanish yo'li oxiri",
      category: 'Buyuruvchi',
      imageName: '9128fc2b567d8b243713d47ee82a2815.webp'
    },
    {
      id: '110',
      code: '4.7',
      name: "Eng kam tezlik",
      fullName: "4.7 Eng kam tezlik",
      category: 'Buyuruvchi',
      imageName: '55ba8f5b2b0ed14037681f93172b9554.webp'
    },
    {
      id: '111',
      code: '4.8',
      name: "Eng kam tezlik oxiri",
      fullName: "4.8 Eng kam tezlik belgilangan yo’lning oxiri",
      category: 'Buyuruvchi',
      imageName: '264ca3a611f6f143e792e22839541513.webp'
    },
    {
      id: '112',
      code: '4.9.1',
      name: "Xavfli yuk yo'nalishi (1)",
      fullName: "4.9.1 Transport vositalarining xavfli yuklar bilan harakatlanish yo'nalishi",
      category: 'Buyuruvchi',
      imageName: '94b523c9c80b8a9079c1f99e7761ee0d.webp'
    },
    {
      id: '113',
      code: '4.9.2',
      name: "Xavfli yuk yo'nalishi (2)",
      fullName: "4.9.2 Transport vositalarining xavfli yuklar bilan harakatlanish yo'nalishi",
      category: 'Buyuruvchi',
      imageName: '773b2a09a9730ec12f07f0474915b2c3.webp'
    },
    {
      id: '114',
      code: '4.9.3',
      name: "Xavfli yuk yo'nalishi (3)",
      fullName: "4.9.3 Transport vositalarining xavfli yuklar bilan harakatlanish yo'nalishi",
      category: 'Buyuruvchi',
      imageName: 'd7f97ee5ee1b92d5686ff3a2b4ec8b18.webp'
    },
    {
      id: '115',
      code: '4.10',
      name: "Otda yurish yo'li",
      fullName: "4.10 Otda yurish  yo'li",
      category: 'Buyuruvchi',
      imageName: '6d7bff162f1e5a95482be626f10e2275.webp'
    },
  
    // --- Axborot-ishora belgilari ---
    {
      id: '116',
      code: '5.1',
      name: "Avtomagistral",
      fullName: "5.1  Avtomagistral",
      category: 'Axborot-ishora',
      imageName: '9a5e4e3cdac8fd18165c5276b39b8c60.webp'
    },
    {
      id: '117',
      code: '5.2',
      name: "Avtomagistralning oxiri",
      fullName: "5.2  Avtomagistralning oxiri",
      category: 'Axborot-ishora',
      imageName: '0eff947010f76e4b213bf45284603caf.webp'
    },
    {
      id: '118',
      code: '5.3',
      name: "Avtomobillar uchun yo’l",
      fullName: "5.3  Avtomobillar uchun mo’ljallangan yo’l",
      category: 'Axborot-ishora',
      imageName: 'a1df2e9afb5a993114cb52662514f20e.webp'
    },
    {
      id: '119',
      code: '5.4',
      name: "Avtomobillar yo’li oxiri",
      fullName: "5.4  Avtomobillar uchun mo’ljallangan yo’lning oxiri",
      category: 'Axborot-ishora',
      imageName: '7369d4a0b867ecfff6ea0d762c8626c9.webp'
    },
    {
      id: '120',
      code: '5.5',
      name: "Bir tomonlama yo’l",
      fullName: "5.5  Bir tomonlama harakatlanish yo’li",
      category: 'Axborot-ishora',
      imageName: 'd62ac39d4291ea52df7b56555dd9a4c6.webp'
    },
    {
      id: '121',
      code: '5.6',
      name: "Bir tomonlama yo’l oxiri",
      fullName: "5.6  Bir tomonlama harakatlanish yo’lining oxiri",
      category: 'Axborot-ishora',
      imageName: '44cea18fcd17cd1ba5a54a5c281603d2.webp'
    },
    {
      id: '122',
      code: '5.7.1',
      name: "Bir tomonlama yo’lga chiqish (1)",
      fullName: "5.7.1 Bir tomonlama harakatlanish yo’liga chiqish",
      category: 'Axborot-ishora',
      imageName: '177676e99b0d373785ddadf5e58d201b.webp'
    },
    {
      id: '123',
      code: '5.7.2',
      name: "Bir tomonlama yo’lga chiqish (2)",
      fullName: "5.7.2 Bir tomonlama harakatlanish yo’liga chiqish",
      category: 'Axborot-ishora',
      imageName: 'f284c21f45df0914513545c66c047aed.webp'
    },
    {
      id: '124',
      code: '5.8.1',
      name: "Bo’laklarda harakat",
      fullName: "5.8.1 Bo’laklar bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '6b7a39e68cb8c40f78228e3101d80a27.webp'
    },
    {
      id: '125',
      code: '5.8.2',
      name: "Bo’lakda harakat (1)",
      fullName: "5.8.2 Bo’lak bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '2d8218dfbda860e860bd7c98151612aa.webp'
    },
    {
      id: '126',
      code: '5.8.2',
      name: "Bo’lakda harakat (2)",
      fullName: "5.8.2 Bo’lak bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'a3728611d5a36c96b19f322bc89e912b.webp'
    },
    {
      id: '127',
      code: '5.8.2',
      name: "Bo’lakda harakat (3)",
      fullName: "5.8.2 Bo’lak bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'b22f5f5bd7f9129b37b9955e9e1c3d00.webp'
    },
    {
      id: '128',
      code: '5.8.2',
      name: "Bo’lakda harakat (4)",
      fullName: "5.8.2 Bo’lak bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '7c31a445af854f2fd03b23adcea1c24d.webp'
    },
    {
      id: '129',
      code: '5.8.3',
      name: "Bo’lak boshlanishi (1)",
      fullName: "5.8.3 Bo’lakning boshlanishi",
      category: 'Axborot-ishora',
      imageName: 'e68327a4569945ff13a516539211ba90.webp'
    },
    {
      id: '130',
      code: '5.8.3',
      name: "Bo’lak boshlanishi (2)",
      fullName: "5.8.3 Bo’lakning boshlanishi",
      category: 'Axborot-ishora',
      imageName: 'ef8238f86ab5526f24243bc75f005928.webp'
    },
    {
      id: '131',
      code: '5.8.4',
      name: "Bo’lak boshlanishi",
      fullName: "5.8.4 Bo’lakning boshlanishi",
      category: 'Axborot-ishora',
      imageName: '8f08bfc3522d0570911d010a7e992c4c.webp'
    },
    {
      id: '132',
      code: '5.8.5',
      name: "Bo’lak oxiri (1)",
      fullName: "5.8.5 Bo’lak oxiri",
      category: 'Axborot-ishora',
      imageName: '5293eebac0ba2c8ad33be2abde812e4c.webp'
    },
    {
      id: '133',
      code: '5.8.5',
      name: "Bo’lak oxiri (2)",
      fullName: "5.8.5 Bo’lak oxiri",
      category: 'Axborot-ishora',
      imageName: 'd0ddd89500d569376479d306d822d5dc.webp'
    },
    {
      id: '134',
      code: '5.8.7',
      name: "Bo’lakda harakat (5)",
      fullName: "5.8.7 Bo’laklar bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '3e381bec412bc25f13ce6e5520653b46.webp'
    },
    {
      id: '135',
      code: '5.8.7',
      name: "Bo’lakda harakat (6)",
      fullName: "5.8.7 Bo’laklar bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '434eb2676fb8771f0897e69004ee67df.webp'
    },
    {
      id: '136',
      code: '5.8.8',
      name: "Bo’lakda harakat (7)",
      fullName: "5.8.8 Bo’laklar bo’yicha harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'c4c89232b8001733598349f7212a1e88.webp'
    },
    {
      id: '137',
      code: '5.8.9',
      name: "Bo’laklar soni",
      fullName: "5.8.9 Bo’laklar soni",
      category: 'Axborot-ishora',
      imageName: 'c087ebfb1c17312719e487402e40f126.webp'
    },
    {
      id: '138',
      code: '5.9',
      name: "Avtobus bo’lagi",
      fullName: "5.9 Belgilangan yo’nalishli transport vositalari uchun mo’ljallangan bo’lak",
      category: 'Axborot-ishora',
      imageName: 'ba5e0777ad13a1e0b45f095ee661223d.webp'
    },
    {
      id: '139',
      code: '5.10.1',
      name: "Avtobus bo’lagi bor yo’l (1)",
      fullName: "5.10.1 Belgilangan yo’nalishli transport vositalari uchun bo’lagi bor yo’l",
      category: 'Axborot-ishora',
      imageName: '248059d8fd463570d55aaf3f335388f7.webp'
    },
    {
      id: '140',
      code: '5.10.2',
      name: "Avtobus bo’lagi bor yo’l (2)",
      fullName: "5.10.2  Belgilangan yo’nalishli transport vositalari uchun bo’lagi bor yo’l",
      category: 'Axborot-ishora',
      imageName: 'a513f0cac9b666972ff2d52129b39300.webp'
    },
    {
      id: '141',
      code: '5.10.3',
      name: "Avtobus bo’lagi bor yo’l (3)",
      fullName: "5.10.3 Belgilangan yo’nalishli transport vositalari uchun bo’lagi bor yo’l",
      category: 'Axborot-ishora',
      imageName: '301dbaf167b8fb1e208ee6bdb0dbe334.webp'
    },
    {
      id: '142',
      code: '5.10.4',
      name: "Avtobus bo’lagi oxiri",
      fullName: "5.10.4 Belgilangan yo’nalishli transport vositalari uchun bo’lagi bor yo’lning oxiri",
      category: 'Axborot-ishora',
      imageName: '700193e46611f84921f94208fe3e61cf.webp'
    },
    {
      id: '143',
      code: '5.11.1',
      name: "Qayirilish joyi",
      fullName: "5.11.1 Qayirilish joyi",
      category: 'Axborot-ishora',
      imageName: 'e6406929485992a317eb5a51124f2cff.webp'
    },
    {
      id: '144',
      code: '5.11.2',
      name: "Qayirilish oralig’i",
      fullName: "5.11.2 Qayirilish oralig’i",
      category: 'Axborot-ishora',
      imageName: 'af2ae9504be398c94db626473cd8c3ee.webp'
    },
    {
      id: '145',
      code: '5.12',
      name: "Avtobus to’xtash joyi",
      fullName: "5.12 Avtobus va trolleybus to’xtash joyi",
      category: 'Axborot-ishora',
      imageName: 'bd5580194b980c46d86cc77fb201523a.webp'
    },
    {
      id: '146',
      code: '5.13',
      name: "Tramvay to’xtash joyi",
      fullName: "5.13 Tramvay to’xtash joyi",
      category: 'Axborot-ishora',
      imageName: '1ea45c41590358b2ee628382795d9b13.webp'
    },
    {
      id: '147',
      code: '5.14',
      name: "Taksi to’xtash joyi",
      fullName: "5.14 Taksi to’xtab turish joyi",
      category: 'Axborot-ishora',
      imageName: '385eac73cdbf542c88bc7ff9944621ac.webp'
    },
    {
      id: '148',
      code: '5.15',
      name: "To’xtab turish joyi",
      fullName: "5.15 To’xtab turish joyi",
      category: 'Axborot-ishora',
      imageName: '05681a3e4b016ae9db26fa64060dca39.webp'
    },
    {
      id: '149',
      code: '5.16.1',
      name: "Piyodalar o’tish joyi (1)",
      fullName: "5.16.1 Piyodalar o’tish joyi",
      category: 'Axborot-ishora',
      imageName: '78199853c2178564d1e71455dbeff35f.webp'
    },
    {
      id: '150',
      code: '5.16.2',
      name: "Piyodalar o’tish joyi (2)",
      fullName: "5.16.2 Piyodalar o’tish joyi",
      category: 'Axborot-ishora',
      imageName: '3ea5e2a0400ec3c6d0e1e05b1c9f5943.webp'
    },
    {
      id: '151',
      code: '5.17.1',
      name: "Yer osti o’tish joyi",
      fullName: "5.17.1 Piyodalarning yer ostidan o’tish joyi",
      category: 'Axborot-ishora',
      imageName: '6acac287e17b2ead1af0df48b1c565fc.webp'
    },
    {
      id: '152',
      code: '5.17.2',
      name: "Yer osti o’tish joyi (2)",
      fullName: "5.17.2 Piyodalarning yer ostidan o’tish joyi",
      category: 'Axborot-ishora',
      imageName: 'de75a618354d280f46e751d817a40518.webp'
    },
    {
      id: '153',
      code: '5.17.3',
      name: "Yer usti o’tish joyi",
      fullName: "5.17.3  Piyodalarning yer ustidan o’tish joyi",
      category: 'Axborot-ishora',
      imageName: '35591951348d4392c744d94b63c79be4.webp'
    },
    {
      id: '154',
      code: '5.17.4',
      name: "Yer usti o’tish joyi (2)",
      fullName: "5.17.4  Piyodalarning yer ustidan o’tish joyi",
      category: 'Axborot-ishora',
      imageName: '5b8809f8e68f5b4b3bbe6564ea8ce79b.webp'
    },
    {
      id: '155',
      code: '5.18',
      name: "Tavsiya tezlik",
      fullName: "5.18 Tavsiya etilgan tezlik",
      category: 'Axborot-ishora',
      imageName: '592c22fb94c7ff54873550271f7a3cbb.webp'
    },
    {
      id: '156',
      code: '5.19.1',
      name: "Berk ko’cha (1)",
      fullName: "5.19.1 Oxiri berk yo’l, ko’cha",
      category: 'Axborot-ishora',
      imageName: '6dace053dba4ef2598922bc21a273790.webp'
    },
    {
      id: '157',
      code: '5.19.2',
      name: "Berk ko’cha (2)",
      fullName: "5.19.2 Oxiri berk yo’l, ko’cha",
      category: 'Axborot-ishora',
      imageName: '12a0293c773e56640d2c82e20a6a9ac0.webp'
    },
    {
      id: '158',
      code: '5.19.3',
      name: "Berk ko’cha (3)",
      fullName: "5.19.3 Oxiri berk yo’l, ko’cha",
      category: 'Axborot-ishora',
      imageName: 'fed7bee750db1fdf3ad450d054727599.webp'
    },
    {
      id: '159',
      code: '5.20.1',
      name: "Yo’nalish ko’rsatkichi (1)",
      fullName: "5.20.1 Yo’nalishlarning dastlabki ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '34eae283a4aa7151f76cb1e3f63271c7.webp'
    },
    {
      id: '160',
      code: '5.20.1',
      name: "Yo’nalish ko’rsatkichi (2)",
      fullName: "5.20.1 Yo’nalishlarning dastlabki ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: 'd8ed186c7bcfc42de505b24f1b4d314c.webp'
    },
    {
      id: '161',
      code: '5.20.1',
      name: "Yo’nalish ko’rsatkichi (3)",
      fullName: "5.20.1 Yo’nalishlarning dastlabki ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '7d95bc0d1510491246fa9aeef1e58965.webp'
    },
    {
      id: '162',
      code: '5.20.2',
      name: "Yo’nalish ko’rsatkichi",
      fullName: "5.20.2 Yo’nalishlarning dastlabki ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '345c542e06481ad9ab3bc0d3f2788e46.webp'
    },
    {
      id: '163',
      code: '5.20.3',
      name: "Harakatlanish tasviri",
      fullName: "5.20.3 Harakatlanish tasviri",
      category: 'Axborot-ishora',
      imageName: '6b870d8b11b9d3530bec65b27b616db8.webp'
    },
    {
      id: '164',
      code: '5.21.1',
      name: "Yo’nalish ko’rsatkichi",
      fullName: "5.21.1 Yo’nalish ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: 'bf4262322d556dc9aec891f574ae0b0e.webp'
    },
    {
      id: '165',
      code: '5.21.2',
      name: "Yo’nalishlar ko’rsatkichi",
      fullName: "5.21.2 Yo’nalishlar ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '609aec3c7ee3ccc34f1886cfda522bda.webp'
    },
    {
      id: '166',
      code: '5.22',
      name: "Aholi punkti boshlanishi",
      fullName: "5.22 Aholi yashaydigan joyning boshlanishi",
      category: 'Axborot-ishora',
      imageName: 'b4e96c7749f134c8bf6867a2135f7b28.webp'
    },
    {
      id: '167',
      code: '5.23',
      name: "Aholi punkti oxiri",
      fullName: "5.23 Aholi yashaydigan joyning oxiri",
      category: 'Axborot-ishora',
      imageName: 'd8755ac25a8e8a437942335bb8a22a15.webp'
    },
    {
      id: '168',
      code: '5.24',
      name: "Aholi punkti boshlanishi (2)",
      fullName: "5.24 Aholi yashaydigan joyning boshlanishi",
      category: 'Axborot-ishora',
      imageName: 'd2be36cc779d7387d79f3627cf4b8de3.webp'
    },
    {
      id: '169',
      code: '5.25',
      name: "Aholi punkti oxiri (2)",
      fullName: "5.25 Aholi yashaydigan joyning oxiri",
      category: 'Axborot-ishora',
      imageName: 'd6b6653b4bac0c1370e06316e500ebb4.webp'
    },
    {
      id: '170',
      code: '5.26',
      name: "Manzil nomi",
      fullName: "5.26 Manzil nomi",
      category: 'Axborot-ishora',
      imageName: '4970918834e64c6b14646a90844b6930.webp'
    },
    {
      id: '171',
      code: '5.27',
      name: "Masofalar ko’rsatkichi",
      fullName: "5.27 Masofalar ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '5e4028415a8f78975f54ccde0ac6e13b.webp'
    },
    {
      id: '172',
      code: '5.28',
      name: "Kilometr belgisi",
      fullName: "5.28 Kilometr belgisi",
      category: 'Axborot-ishora',
      imageName: 'c77b2cc94c8cbed4783b1824c7ab7fa8.webp'
    },
    {
      id: '173',
      code: '5.29.1',
      name: "Yo’l raqami (1)",
      fullName: "5.29.1  Yo’l raqami",
      category: 'Axborot-ishora',
      imageName: 'fcc3a5ee45a2d2f898cd27e3a94f192e.webp'
    },
    {
      id: '174',
      code: '5.29.2',
      name: "Yo’l raqami (2)",
      fullName: "5.29.2 Yo’l raqami",
      category: 'Axborot-ishora',
      imageName: '628906778ad136e1b17e5ef55ed010a2.webp'
    },
    {
      id: '175',
      code: '5.29.2',
      name: "Yo’l raqami (3)",
      fullName: "5.29.2 Yo’l raqami",
      category: 'Axborot-ishora',
      imageName: '1cbf763922740cdca15cc059e0395339.webp'
    },
    {
      id: '176',
      code: '5.29.2',
      name: "Yo’l raqami (4)",
      fullName: "5.29.2 Yo’l raqami",
      category: 'Axborot-ishora',
      imageName: 'e490f10ff0cd71c1ebc9191f3b2484d6.webp'
    },
    {
      id: '177',
      code: '5.30.1',
      name: "Yuk avto yo’nalishi (1)",
      fullName: "5.30.1 Yuk avtomobillari uchun harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'c10d5c518df1056ef9ce9c1381339c50.webp'
    },
    {
      id: '178',
      code: '5.30.2',
      name: "Yuk avto yo’nalishi (2)",
      fullName: "5.30.2 Yuk avtomobillari uchun harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'b46b61c2ebcf04544b5d5df02e292aef.webp'
    },
    {
      id: '179',
      code: '5.30.3',
      name: "Yuk avto yo’nalishi (3)",
      fullName: "5.30.3 Yuk avtomobillari uchun harakatlanish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'fb28ea800b8ad68e97af678926c78317.webp'
    },
    {
      id: '180',
      code: '5.31',
      name: "Aylanib o’tish",
      fullName: "5.31. Aylanib o’tish tasviri",
      category: 'Axborot-ishora',
      imageName: 'af76a4849e02707aa714b0288007939e.webp'
    },
    {
      id: '181',
      code: '5.32.1',
      name: "Chetlab o’tish (o'ng)",
      fullName: "5.32.1 Chetlab o’tish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '6613bf26660aadd66a8bf489f7634101.webp'
    },
    {
      id: '182',
      code: '5.32.2',
      name: "Chetlab o’tish (chap)",
      fullName: "5.32.2 Chetlab o’tish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: 'f2c6b47916c72f4d2356731e065dee56.webp'
    },
    {
      id: '183',
      code: '5.32.3',
      name: "Chetlab o’tish (har ikki)",
      fullName: "5.32.3 Chetlab o’tish yo’nalishi",
      category: 'Axborot-ishora',
      imageName: '1e50493db9846fd8c73796f6d64c07c2.webp'
    },
    {
      id: '184',
      code: '5.33',
      name: "To’xtash chizig'i",
      fullName: "5.33 To’xtash",
      category: 'Axborot-ishora',
      imageName: '14df9d860315de5904396cd5410ae1bb.webp'
    },
    {
      id: '185',
      code: '5.34.1',
      name: "Qayta tizilish (1)",
      fullName: "5.34.1 Boshqa qatnov qismiga qayta tizilishning boshlang’ich ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: '89c0833c51b462e4392ecf99196acdcb.webp'
    },
    {
      id: '186',
      code: '5.34.2',
      name: "Qayta tizilish (2)",
      fullName: "5.34.2 Boshqa qatnov qismiga qayta tizilishning boshlang’ich ko’rsatkichi",
      category: 'Axborot-ishora',
      imageName: 'c4b66a4e83a4dbb13868b75778d20a0d.webp'
    },
    {
      id: '187',
      code: '5.35',
      name: "Reversiv harakat",
      fullName: "5.35 Reversiv harakatlanish",
      category: 'Axborot-ishora',
      imageName: 'df3dfa5caf0ad4a4007c85c7083372a2.webp'
    },
    {
      id: '188',
      code: '5.36',
      name: "Reversiv harakat oxiri",
      fullName: "5.36 Reversiv harakatlanish oxiri",
      category: 'Axborot-ishora',
      imageName: '32965405710635193156852c27aaa867.webp'
    },
    {
      id: '189',
      code: '5.37',
      name: "Reversivga chiqish",
      fullName: "5.37 Reversiv harakatlanish yo’liga chiqish",
      category: 'Axborot-ishora',
      imageName: '5a5cca7e21e3917db6da242fcebf6dcf.webp'
    },
    {
      id: '190',
      code: '5.38',
      name: "Turar-joy dahasi",
      fullName: "5.38  Turar-joy dahasi",
      category: 'Axborot-ishora',
      imageName: 'cf18653baa4d818b745ea491c3e42d83.webp'
    },
    {
      id: '191',
      code: '5.39',
      name: "Turar-joy dahasi oxiri",
      fullName: "5.39 Turar-joy dahasining oxiri",
      category: 'Axborot-ishora',
      imageName: '3cab891324d7bfd09d564b49e03a7cd9.webp'
    },
    {
      id: '192',
      code: '5.40',
      name: "Falokatli kirish yo’li",
      fullName: "5.40 Falokatli holatlar uchun kirish yo’li",
      category: 'Axborot-ishora',
      imageName: '183e4fd06e6f0c1affff3be2756e1352.webp'
    },
    {
      id: '193',
      code: '5.41',
      name: "Foto va video",
      fullName: "5.41  Surat va video",
      category: 'Axborot-ishora',
      imageName: 'd31fb8035fcd7924c1f5756c87545294.webp'
    },
    {
      id: '194',
      code: '5.43',
      name: "Radar",
      fullName: "5.43 Radar",
      category: 'Axborot-ishora',
      imageName: '184782d00db18598ccebd88e0d8ded14.webp'
    },
    {
      id: '195',
      code: '5.42',
      name: "Qizilda o'ngga burilish",
      fullName: "5.42 Qizil rangda o'ng tomonga burilish",
      category: 'Axborot-ishora',
      imageName: '848ed90abf1b93ca15addaad0b78d5d7.webp'
    },
    {
      id: '196',
      code: '5.44',
      name: "Veloyo'lak (bo'lak)",
      fullName: "5.44 Velosipedlar uchun harakatlanish bo'lagi",
      category: 'Axborot-ishora',
      imageName: 'ac0f10e2ae194873efc05d1c2b9c22a6.webp'
    },
    {
      id: '197',
      code: '5.45',
      name: "Veloyo'lak oxiri (bo'lak)",
      fullName: "5.45 Velosipedlar uchun harakatlanish bo'lagining oxiri",
      category: 'Axborot-ishora',
      imageName: '3475187efed0320b6ee2b6986083839d.webp'
    },
  
    // --- Servis belgilari ---
    {
      id: '198',
      code: '6.1',
      name: "Tibbiy yordam",
      fullName: "6.1 Tibbiy yordam ko’rsatish joyi",
      category: 'Servis',
      imageName: 'c16b315e8d7870ba94a999290885b9dc.webp'
    },
    {
      id: '199',
      code: '6.2',
      name: "Shifoxona",
      fullName: "6.2 Shifoxona",
      category: 'Servis',
      imageName: '1f7501e761ab4adf572933e93853184d.webp'
    },
    {
      id: '200',
      code: '6.3',
      name: "Zapravka",
      fullName: "6.3 Yonilg’i shaxobchasi",
      category: 'Servis',
      imageName: 'fb6b6282bb710902ccd949286091a12a.webp'
    },
    {
      id: '201',
      code: '6.4',
      name: "Avtoservis",
      fullName: "6.4 Texnik xizmat ko’rsatish joyi",
      category: 'Servis',
      imageName: '73844391424c494a98c9326ae001fc88.webp'
    },
    {
      id: '202',
      code: '6.5',
      name: "Avtoyuvish",
      fullName: "6.5 Transport vositalarini yuvish joyi",
      category: 'Servis',
      imageName: 'f6aa7add832f2954a5512a22bf6d18b4.webp'
    },
    {
      id: '203',
      code: '6.6',
      name: "Telefon",
      fullName: "6.6 Telefon",
      category: 'Servis',
      imageName: '93bb0f3e26f9269c4165815b5b3b780f.webp'
    },
    {
      id: '204',
      code: '6.7',
      name: "Oshxona",
      fullName: "6.7 Oshxona",
      category: 'Servis',
      imageName: '0f7ae1a174ecbdd1e54b6c06bfd304d8.webp'
    },
    {
      id: '205',
      code: '6.8',
      name: "Ichimlik suvi",
      fullName: "6.8 Ichimlik suvi",
      category: 'Servis',
      imageName: '951ea3ba2c277734fad12c032e56f36f.webp'
    },
    {
      id: '206',
      code: '6.9',
      name: "Mehmonxona",
      fullName: "6.9 Mehmonxona",
      category: 'Servis',
      imageName: '63af23f80d8589264651c2e6dfcb0fd2.webp'
    },
    {
      id: '207',
      code: '6.10',
      name: "Kemping",
      fullName: "6.10 Kemping",
      category: 'Servis',
      imageName: 'cb96102187a0b6cdfa49776a3029b7e2.webp'
    },
    {
      id: '208',
      code: '6.11',
      name: "Dam olish joyi",
      fullName: "6.11 Dam olish joyi",
      category: 'Servis',
      imageName: '2f522edf1046a131124890c0237a8528.webp'
    },
    {
      id: '209',
      code: '6.12',
      name: "YPX maskani",
      fullName: "6.12 Yo’l patrul xizmati maskani",
      category: 'Servis',
      imageName: '53ff2b90122f5b8f6ff49cc7be1b0344.webp'
    },
    {
      id: '210',
      code: '6.13',
      name: "Xalqaro nazorat punkti",
      fullName: "6.13 Xalqaro avtomobillarni tashish nazorat punkti",
      category: 'Servis',
      imageName: 'c211b48c034020d8bdbd4002340c74d6.webp'
    },
    {
      id: '211',
      code: '6.14',
      name: "Hojatxona",
      fullName: "6.14 Xojatxona",
      category: 'Servis',
      imageName: 'f5e1b422b47b025c23778d6f3119a1b6.webp'
    },
    {
      id: '212',
      code: '6.15',
      name: "Axlat quti",
      fullName: "6.15 Axlat quti",
      category: 'Servis',
      imageName: '24fefd4cab75ca2dc7244156eb19c62d.webp'
    },
    {
      id: '213',
      code: '6.16',
      name: "Basseyn/Sohil",
      fullName: "6.16 Basseyn yoki sohil bo'yi",
      category: 'Servis',
      imageName: '1011ab35a00d48dd6f518f8681f524ea.webp'
    },
    {
      id: '214',
      code: '6.17',
      name: "Polisiya",
      fullName: "6.17 Polisiya",
      category: 'Servis',
      imageName: '48846f41b391baa951db2a4236e27137.webp'
    },
  
    // --- Qo'shimcha axborot belgilari ---
    {
      id: '215',
      code: '7.1.1',
      name: "Manzilgacha masofa",
      fullName: "7.1.1 Manzilgacha bo’lgan masofa",
      category: "Qo'shimcha axborot",
      imageName: '383d831efb9113b53c84a22cc9e62283.webp'
    },
    {
      id: '216',
      code: '7.1.2',
      name: "Masofa (stop)",
      fullName: "7.1.2 Manzilgacha bo’lgan masofa",
      category: "Qo'shimcha axborot",
      imageName: '32b2de729959cd2fddf8ecccf481ad38.webp'
    },
    {
      id: '217',
      code: '7.1.3',
      name: "Masofa (o'ng)",
      fullName: "7.1.3 Manzilgacha bo’lgan masofa",
      category: "Qo'shimcha axborot",
      imageName: 'cc2394f8c65a4af5f92ef3e748dc4f95.webp'
    },
    {
      id: '218',
      code: '7.1.4',
      name: "Masofa (chap)",
      fullName: "7.1.4 Manzilgacha bo’lgan masofa",
      category: "Qo'shimcha axborot",
      imageName: '4c2f783645180fdd16f8e5f75ab5a7f1.webp'
    },
    {
      id: '219',
      code: '7.2.1',
      name: "Ta’sir oralig’i",
      fullName: "7.2.1 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: 'c242706ccd4e5495f6fdc8d9fa96d466.webp'
    },
    {
      id: '220',
      code: '7.2.2',
      name: "Ta’sir oralig’i (yuqori)",
      fullName: "7.2.2 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: '8ad77e48fd1ed090f75c601da8b3e4c1.webp'
    },
    {
      id: '221',
      code: '7.2.3',
      name: "Ta’sir oralig’i oxiri",
      fullName: "7.2.3 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: '4db7d9a7151d310a49e4387520fe4ff9.webp'
    },
    {
      id: '222',
      code: '7.2.4',
      name: "Ta’sir oralig’i davomi",
      fullName: "7.2.4 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: 'fd997667cd84f93024b79de447d87966.webp'
    },
    {
      id: '223',
      code: '7.2.5',
      name: "Ta’sir oralig’i (o'ng)",
      fullName: "7.2.5 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: 'd55197ef346c68d64b667e0c133b69f2.webp'
    },
    {
      id: '224',
      code: '7.2.6',
      name: "Ta’sir oralig’i (chap)",
      fullName: "7.2.6 Ta’sir oralig’i",
      category: "Qo'shimcha axborot",
      imageName: '08f1cd663b49cdb0434baf025bc81466.webp'
    },
    {
      id: '225',
      code: '7.3.1',
      name: "Ta’sir yo’nalishi (o'ng)",
      fullName: "7.3.1 Ta’sir yo’nalishlari",
      category: "Qo'shimcha axborot",
      imageName: 'd4daaf1626c107d92209d94086b53140.webp'
    },
    {
      id: '226',
      code: '7.3.2',
      name: "Ta’sir yo’nalishi (chap)",
      fullName: "7.3.2 Ta’sir yo’nalishlari",
      category: "Qo'shimcha axborot",
      imageName: 'b288170f4af2db866a1b14a888e91701.webp'
    },
    {
      id: '227',
      code: '7.3.3',
      name: "Ta’sir yo’nalishi (har ikki)",
      fullName: "7.3.3 Ta’sir yo’nalishlari",
      category: "Qo'shimcha axborot",
      imageName: '04a3c505677f566132892d11c608ce38.webp'
    },
    {
      id: '228',
      code: '7.4.1',
      name: "Yuk avtomobillari",
      fullName: "7.4.1 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: 'edecde2a63a9cd838b05f8ce00392b68.webp'
    },
    {
      id: '229',
      code: '7.4.2',
      name: "Tirkamali avto",
      fullName: "7.4.2 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '20cb471a73137d2b8722888089adda15.webp'
    },
    {
      id: '230',
      code: '7.4.3',
      name: "Yengil avto",
      fullName: "7.4.3 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: 'df29521fb29b6c3128af017e7f677875.webp'
    },
    {
      id: '231',
      code: '7.4.4',
      name: "Avtobus",
      fullName: "7.4.4 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '5d674b565cf5043bd3c766b92d8d86ad.webp'
    },
    {
      id: '232',
      code: '7.4.5',
      name: "Traktor",
      fullName: "7.4.5 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '1476a1683bd69bdcee50493a9cee4151.webp'
    },
    {
      id: '233',
      code: '7.4.6',
      name: "Mototsikl",
      fullName: "7.4.6 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '9b176580ded7b6a1855a3bad0e685af1.webp'
    },
    {
      id: '234',
      code: '7.4.7',
      name: "Velosiped",
      fullName: "7.4.7 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '478132a8973d41d987e53b83d6cba96d.webp'
    },
    {
      id: '235',
      code: '7.4.8',
      name: "Xavfli yuk",
      fullName: "7.4.8 Transport vositasining turi",
      category: "Qo'shimcha axborot",
      imageName: '9e4b161a2923e929463b9ba611a43422.webp'
    },
    {
      id: '236',
      code: '7.5.1',
      name: "Dam olish kunlari",
      fullName: "7.5.1 Shanba, yakshanba va bayram kunlari",
      category: "Qo'shimcha axborot",
      imageName: '569b00644357eeb049dfbff9aa43f3f8.webp'
    },
    {
      id: '237',
      code: '7.5.2',
      name: "Ish kunlari",
      fullName: "7.5.2 Ish kunlari",
      category: "Qo'shimcha axborot",
      imageName: '733cb5c100feb9a47240b7fd42a2a744.webp'
    },
    {
      id: '238',
      code: '7.5.3',
      name: "Hafta kunlari",
      fullName: "7.5.3 Hafta kunlari",
      category: "Qo'shimcha axborot",
      imageName: '5b222d9da08fe3f47ce216e19a01f6a5.webp'
    },
    {
      id: '239',
      code: '7.5.4',
      name: "Amal qilish vaqti (1)",
      fullName: "7.5.4 Amal qilish vaqti",
      category: "Qo'shimcha axborot",
      imageName: '54096c43556f89f2260a3c02fe12e0a3.webp'
    },
    {
      id: '240',
      code: '7.5.5',
      name: "Amal qilish vaqti (2)",
      fullName: "7.5.5 Amal qilish vaqti",
      category: "Qo'shimcha axborot",
      imageName: 'c6503ea57232714ecf78b8b80d69cc48.webp'
    },
    {
      id: '241',
      code: '7.5.6',
      name: "Amal qilish vaqti (3)",
      fullName: "7.5.6 Amal qilish vaqti",
      category: "Qo'shimcha axborot",
      imageName: 'ddea8da7a64e0d8eddce14e6e0e9d006.webp'
    },
    {
      id: '242',
      code: '7.5.7',
      name: "Amal qilish vaqti (4)",
      fullName: "7.5.7 Amal qilish vaqti",
      category: "Qo'shimcha axborot",
      imageName: '1206ed2f8d6db7614c09b9e1f3502186.webp'
    },
    {
      id: '243',
      code: '7.6.1',
      name: "To’xtab turish usuli (1)",
      fullName: "7.6.1 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'd7336a219aba962805c2e9816f21577d.webp'
    },
    {
      id: '244',
      code: '7.6.2',
      name: "To’xtab turish usuli (2)",
      fullName: "7.6.2 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: '67e499ed72e4d8ad86b97781036a80b5.webp'
    },
    {
      id: '245',
      code: '7.6.3',
      name: "To’xtab turish usuli (3)",
      fullName: "7.6.3 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: '188e322589273aea2fdb4ded13772d98.webp'
    },
    {
      id: '246',
      code: '7.6.4',
      name: "To’xtab turish usuli (4)",
      fullName: "7.6.4 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'c9d89dadc29f4a0c51eca60de9f80888.webp'
    },
    {
      id: '247',
      code: '7.6.5',
      name: "To’xtab turish usuli (5)",
      fullName: "7.6.5 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'caf5ed1995c3cb26f34d5eeeae5b2576.webp'
    },
    {
      id: '248',
      code: '7.6.6',
      name: "To’xtab turish usuli (6)",
      fullName: "7.6.6 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'd518d7fc7c01a6e919e771efdf9061b6.webp'
    },
    {
      id: '249',
      code: '7.6.7',
      name: "To’xtab turish usuli (7)",
      fullName: "7.6.7 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'd9f5443f7aef6c89a34fb947acc472cd.webp'
    },
    {
      id: '250',
      code: '7.6.8',
      name: "To’xtab turish usuli (8)",
      fullName: "7.6.8 Transport vositasini to’xtab turish joyiga qo’yish usuli",
      category: "Qo'shimcha axborot",
      imageName: 'db0318fdfb6effc8481ef0fa397f5f4b.webp'
    },
    {
      id: '251',
      code: '7.7',
      name: "Dvigatelsiz turish",
      fullName: "7.7 Yurgizgichni ishlatmasdan to’xtab turish joyi",
      category: "Qo'shimcha axborot",
      imageName: '8d17349ab3e799360404b62046429464.webp'
    },
    {
      id: '252',
      code: '7.8',
      name: "Pullik xizmat",
      fullName: "7.8 Pullik xizmat ko’rsatish joyi",
      category: "Qo'shimcha axborot",
      imageName: '1bbd24b01373f5cf52f529fcbde2eacf.webp'
    },
    {
      id: '253',
      code: '7.9',
      name: "Turish muddati cheklangan",
      fullName: "7.9 To’xtab turish muddati cheklangan",
      category: "Qo'shimcha axborot",
      imageName: '6ba094e07e5657178e9e109e13afed52.webp'
    },
    {
      id: '254',
      code: '7.10',
      name: "Avto ko’rik joyi",
      fullName: "7.10 Avtomobillarni ko’rikdan o’tkazish joyi",
      category: "Qo'shimcha axborot",
      imageName: '5a8c716dc5584713630bc4a9e5e13ebf.webp'
    },
    {
      id: '255',
      code: '7.11',
      name: "Vazn cheklovi",
      fullName: "7.11 To’la vazni cheklangan",
      category: "Qo'shimcha axborot",
      imageName: 'b4a97a3501c05e92c75465f4de207c65.webp'
    },
    {
      id: '256',
      code: '7.12',
      name: "Xavfli yo’l yoqasi",
      fullName: "7.12 Xavfli yo’l yoqasi",
      category: "Qo'shimcha axborot",
      imageName: '4044fd2273512e7c27da07a02914aac4.webp'
    },
    {
      id: '257',
      code: '7.13',
      name: "Asosiy yo’l yo’nalishi",
      fullName: "7.13 Asosiy yo’lning yo’nalishi",
      category: "Qo'shimcha axborot",
      imageName: 'b330d8e34db8aad693696aa690f29ebd.webp'
    },
    {
      id: '258',
      code: '7.14',
      name: "Harakatlanish bo’lagi",
      fullName: "7.14 Harakatlanish bo’lagi",
      category: "Qo'shimcha axborot",
      imageName: '1197d7f9245fe6c9f3a12aa749b807a9.webp'
    },
    {
      id: '259',
      code: '7.15',
      name: "Ko’zi ojiz piyodalar",
      fullName: "7.15 Ko’zi ojiz piyodalar",
      category: "Qo'shimcha axborot",
      imageName: 'bc702128f86c8393a8beef9682a50eeb.webp'
    },
    {
      id: '260',
      code: '7.16',
      name: "Nam qoplama",
      fullName: "7.16 Nam qoplama",
      category: "Qo'shimcha axborot",
      imageName: 'ce1c5d80314ff6f323e2fe8e25b57060.webp'
    },
    {
      id: '261',
      code: '7.17',
      name: "Nogironlar",
      fullName: "7.17 Nogironlar",
      category: "Qo'shimcha axborot",
      imageName: '6cf81ec73b737354cadfb8d57b4c83e3.webp'
    },
    {
      id: '262',
      code: '7.18',
      name: "Nogironlar mustasno",
      fullName: "7.18 Nogironlar mustasno",
      category: "Qo'shimcha axborot",
      imageName: '09d79920c2ba91a0d950ce696b24213a.webp'
    },
    {
      id: '263',
      code: '7.19',
      name: "Foto/Video radar",
      fullName: "7.19 Chorrahadagi kamera",
      category: "Qo'shimcha axborot",
      imageName: '9ae41ce197b52143debbe37e8356b930.webp'
    },
    {
      id: '264',
      code: '7.20',
      name: "Xavfli yuk klassi",
      fullName: "7.20 Xavfli yuk",
      category: "Qo'shimcha axborot",
      imageName: '69a44df69aa8f022c9997e531c50de50.webp'
    },
    {
      id: '265',
      code: '7.21',
      name: "Evakuator ishlamoqda",
      fullName: "7.21 Evakuator ishlamoqda",
      category: "Qo'shimcha axborot",
      imageName: '5c19574552e941eed9e3445ea6ec21ea.webp'
    },
    {
      id: '266',
      code: '7.21.1',
      name: "Marshrutli transport (1)",
      fullName: "7.21.1 Marshrutli transport vositasi turi",
      category: "Qo'shimcha axborot",
      imageName: '559d4b70415ee432c29a199bcfa43fec.webp'
    },
    {
      id: '267',
      code: '7.21.2',
      name: "Marshrutli transport (2)",
      fullName: "7.21.2 Marshrutli transport vositasi turi",
      category: "Qo'shimcha axborot",
      imageName: '1dab5d5484b5d86bd213c211381ef629.webp'
    },
    {
      id: '268',
      code: '7.21.3',
      name: "Marshrutli transport (3)",
      fullName: "7.21.3 Marshrutli transport vositasi turi",
      category: "Qo'shimcha axborot",
      imageName: 'e60191974f1ef274c8c200ddb1ba0d85.webp'
    },
    {
      id: '269',
      code: 'To\'siq',
      name: "To'siq",
      fullName: "To'siq",
      category: "Qo'shimcha axborot",
      imageName: '8139f18ba2dc17b152189f4d4624af31.webp'
    }
  
  
];



// use getImageSource and IMAGE_MAP from utils/signImages.ts

// ==================== COMPONENT ====================
const RoadSigns = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSign, setSelectedSign] = useState<Sign | null>(null);
  const { dark } = useSettings();
  const [showItems, setShowItems] = useState(false);
  const [isPreloading, setIsPreloading] = useState(true);

  React.useEffect(() => {
    const task = InteractionManager.runAfterInteractions(async () => {
      try {
        // Preload all local image modules so the UI shows instantly once revealed.
        const modules = Object.values(IMAGE_MAP);
        await Promise.all(
          modules.map((m: any) =>
            // Asset.fromModule is safe for local require() modules in Expo
            (async () => {
              try {
                const { Asset } = await import('expo-asset');
                await Asset.fromModule(m).downloadAsync();
              } catch (e) {
                // ignore individual failures
              }
            })()
          )
        );
      } finally {
        // Reveal items and hide spinner
        setIsPreloading(false);
        setShowItems(true);
      }
    });
    return () => {
      if ((task as any).cancel) (task as any).cancel();
    };
  }, []);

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

  // ── Theme helpers ───────────────────────────────────────────────────────
  const t = dark ? darkTheme : lightTheme;

  // ── Category icon helper ────────────────────────────────────────────────
  const getCategoryIcon = (title: string): string => {
    switch (title) {
      case 'Ogohlantiruvchi': return 'alert';
      case 'Ustunlik':        return 'priority-high';
      case 'Taqiqlovchi':     return 'cancel';
      case 'Buyruq':          return 'arrow-decision';
      case 'Maxsus buyruq':   return 'arrow-decision-auto';
      case 'Axborot':         return 'information';
      case 'Xizmat':          return 'tools';
      default:                return 'sign-direction';
    }
  };

  // ─────────────────────── RENDER ──────────────────────────────────────────
  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: t.bg }]}
    >
      <StatusBar
        barStyle={dark ? 'light-content' : 'dark-content'}
        backgroundColor={t.headerBg}
      />
      
      {isPreloading && (
        <View style={styles.loadingOverlay} pointerEvents="auto">
          <ActivityIndicator size="large" color={t.accent} />
        </View>
      )}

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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <View style={[styles.hero, { backgroundColor: t.headerBg }]}>
          <View style={styles.heroIconBg}>
            <MaterialCommunityIcons name="traffic-light" size={36} color="#fff" />
          </View>
          <Text style={styles.heroTitle}>269 ta yo'l belgisi</Text>
          <Text style={styles.heroTag}>Yangi yo'l belgilari 2025</Text>
        </View>

        {/* ── Search ────────────────────────────────────────────────── */}
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: t.card, ...shadowSmall }]}>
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
              <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.5}>
                <Ionicons name="close-circle" size={18} color={t.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── Categories ────────────────────────────────────────────── */}
        <View style={styles.content}>
          {filteredCategories.length === 0 ? (
            <View style={styles.empty}>
              <MaterialCommunityIcons name="text-search" size={56} color={t.muted} />
              <Text style={[styles.emptyTitle, { color: t.muted }]}>
                Hech qanday belgi topilmadi
              </Text>
              <Text style={[styles.emptySub, { color: t.mutedLight }]}>
                Boshqa kalit so'zlar bilan qidiring
              </Text>
            </View>
          ) : (
            filteredCategories.map((category, idx) => (
              <View key={idx} style={styles.categorySection}>
                {/* Category header */}
                <View
                  style={[styles.catHeader, { backgroundColor: t.card }, shadowSmall]}
                >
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

                {/* Sign grid — 3 columns */}
                <View style={styles.grid}>
                  {showItems ? (
                    category.signs.map((sign) => (
                      <TouchableOpacity
                        key={sign.id}
                        style={[styles.card, { backgroundColor: t.card }, shadowSmall]}
                        onPress={() => setSelectedSign(sign)}
                        activeOpacity={0.75}
                      >
                        {/* Image box */}
                        <View style={[styles.imgBox, { backgroundColor: t.imgBg }]}>
                          <Image
                            source={getImageSource(sign.imageName)}
                            style={styles.img}
                            contentFit="contain"
                            transition={200}
                            cachePolicy="memory-disk"
                          />
                        </View>

                        {/* Code + short name row */}
                        <View style={styles.infoRow}>
                          <Text style={[styles.cardCode, { color: t.accent }]} numberOfLines={1}>
                            {sign.code}
                          </Text>
                          <Text style={[styles.cardName, { color: t.secondary }]} numberOfLines={2} ellipsizeMode="tail">
                            {sign.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))
                  ) : (
                    // lightweight placeholder avoids heavy rendering on first mount
                    <View style={styles.gridPlaceholder} />
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* ── Detail Modal ──────────────────────────────────────────────── */}
      <Modal
        visible={!!selectedSign}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedSign(null)}
      >
        <View style={styles.overlay}>
          <View
            style={[
              styles.modal,
              { backgroundColor: t.card },
              shadowLarge,
            ]}
          >
            {/* Close */}
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: t.closeBg }]}
              onPress={() => setSelectedSign(null)}
              activeOpacity={0.6}
            >
              <Ionicons name="close" size={22} color={t.muted} />
            </TouchableOpacity>

            {selectedSign && (
              <>
                {/* Large image */}
                <View
                  style={[styles.modalImgBox, { backgroundColor: t.imgBg }]}
                >
                  <Image
                    source={getImageSource(selectedSign.imageName)}
                    style={styles.modalImg}
                    contentFit="contain"
                    transition={200}
                    cachePolicy="memory-disk"
                  />
                </View>

                {/* Code badge */}
                <View
                  style={[
                    styles.modalCodeBadge,
                    { backgroundColor: dark ? t.iconBg : '#e8f1fd' },
                  ]}
                >
                  <Text style={[styles.modalCodeText, { color: t.accent }]}>
                    {selectedSign.code}
                  </Text>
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
  bg:         '#f0f4f8',
  card:       '#ffffff',
  headerBg:   '#3a7bd5',
  accent:     '#3a7bd5',
  text:       '#1e293b',
  secondary:  '#475569',
  muted:      '#64748b',
  mutedLight: '#94a3b8',
  imgBg:      '#f1f5f9',
  iconBg:     '#e8f1fd',
  closeBg:    '#f1f5f9',
};

const darkTheme = {
  bg:         '#0a0f1a',
  card:       '#131c2e',
  headerBg:   '#1a2540',
  accent:     '#5b9aef',
  text:       '#e2e8f0',
  secondary:  '#94a3b8',
  muted:      '#64748b',
  mutedLight: '#475569',
  imgBg:      '#1e2a42',
  iconBg:     '#1e2a42',
  closeBg:    '#1e2a42',
};

// ==================== SHARED SHADOWS ====================
const shadowSmall = Platform.OS === 'ios'
  ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 }
  : { elevation: 2 };

const shadowLarge = Platform.OS === 'ios'
  ? { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16 }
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
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 8 : 14,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: '#fff', textAlign: 'center' },
  headerSpacer: { width: 40 },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    zIndex: 9999,
  },

  // Scroll
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 48 },

  // Hero
  hero: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  heroIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 6 },
  heroTag: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
  },

  // Search
  searchRow: { paddingHorizontal: 16, marginTop: -20, marginBottom: 20, zIndex: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
    marginRight: 6,
  },

  // Content
  content: { paddingHorizontal: 16 },

  // Category
  categorySection: { marginBottom: 24 },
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

  // Grid (3 columns, manual spacing)
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  // Sign card
  card: {
    width: '31.5%',
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  imgBox: {
    width: '100%',
    height: 68,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    marginBottom: 8,
  },
  img: { width: '100%', height: '100%' },

  infoRow: { width: '100%', alignItems: 'center' },
  gridPlaceholder: { height: 8 },
  cardCode: { fontSize: 11, fontWeight: '700', marginBottom: 3 },
  cardName: { fontSize: 10, fontWeight: '500', textAlign: 'center', lineHeight: 14 },

  // Empty
  empty: { paddingVertical: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 17, fontWeight: '600', marginTop: 14, marginBottom: 4 },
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
  modalCodeText: { fontSize: 17, fontWeight: '800' },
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