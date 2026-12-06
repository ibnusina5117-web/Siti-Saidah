import { AudioClipSegment } from "../utils/audioPlayer";

export type GenderForm = "masculine" | "feminine";

export interface DialogueLine {
  id: string;
  speakerArabic: string;
  speakerIndonesian: string;
  speakerRole: "first" | "second";
  voiceName: "Fenrir" | "Charon" | "Kore" | "Zephyr";
  audioClip?: AudioClipSegment;
  arabicWithTashkeel: string;
  arabicNoTashkeel: string;
  transliteration: string;
  indonesian: string;
  grammarNote?: string;
  highlightToken?: string;
  wordBreakdown: Array<{
    arabic: string;
    translit: string;
    meaning: string;
  }>;
}

export interface DialogueLesson {
  id: "A" | "B";
  titleArabic: string;
  instructionArabic: string;
  titleIndonesian: string;
  gender: GenderForm;
  genderLabelArabic: string;
  genderLabelIndonesian: string;
  imagePath: string;
  imageAlt: string;
  fullAudioSrc: string;
  speakers: {
    first: { arabic: string; indonesian: string; voice: "Fenrir" | "Kore" };
    second: { arabic: string; indonesian: string; voice: "Charon" | "Zephyr" };
  };
  lines: DialogueLine[];
}

export interface VocabPair {
  id: string;
  conceptIndonesian: string;
  grammarRule: string;
  masculine: {
    arabic: string;
    transliteration: string;
    indonesian: string;
    endingMark: string;
    voiceName: "Fenrir" | "Charon";
    audioClip?: AudioClipSegment;
    imagePath: string;
    imageAlt: string;
  };
  feminine: {
    arabic: string;
    transliteration: string;
    indonesian: string;
    endingMark: string;
    voiceName: "Kore" | "Zephyr";
    audioClip?: AudioClipSegment;
    imagePath: string;
    imageAlt: string;
  };
}

export interface PracticeQuestion {
  id: string;
  promptIndonesian: string;
  audioText: string;
  audioVoice: "Fenrir" | "Charon" | "Kore" | "Zephyr";
  audioClip?: AudioClipSegment;
  options: Array<{
    id: string;
    arabic: string;
    indonesian: string;
  }>;
  correctOptionId: string;
  explanation: string;
}

export function stripArabicTashkeel(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, "");
}

const HIWAR_1_AUDIO = "/assets/aistudio/hiwar-1.mp3_d00b8c60.mpeg";
const HIWAR_2_AUDIO = "/assets/aistudio/hiwar-2.mp3_3fd3d7ee.mpeg";
const MUFRODAT_1_AUDIO = "/assets/aistudio/mufrodat-1.mp3_b949c6b3.mpeg";
const MUFRODAT_4_AUDIO = "/assets/aistudio/mufrodat-4.mp3_cb8fc8d0.mpeg";
const MUFRODAT_6_AUDIO = "/assets/aistudio/mufrodat-6.mp3_5cf6be3c.mpeg";

export const DIALOGUE_LESSONS: Record<"A" | "B", DialogueLesson> = {
  A: {
    id: "A",
    titleArabic: "الْحِوَارُ الْأَوَّلُ ( أ )",
    instructionArabic: "أُنْظُرْ وَاسْتَمِعْ وَأَعِدْ",
    titleIndonesian: "Percakapan Pertama (أ) — Mudzakkar (Laki-laki)",
    gender: "masculine",
    genderLabelArabic: "لِلْمُذَكَّرِ",
    genderLabelIndonesian: "Bentuk mudzakkar",
    imagePath: "/assets/aistudio/crops/hiwar_a_khalid_khalil.jpg",
    imageAlt: "Foto percakapan Khalid dan Khalil saling menyapa dengan berjabat tangan",
    fullAudioSrc: HIWAR_1_AUDIO,
    speakers: {
      first: { arabic: "خالد", indonesian: "Khalid", voice: "Fenrir" },
      second: { arabic: "خليل", indonesian: "Khalil", voice: "Charon" },
    },
    lines: [
      {
        id: "a-1",
        speakerArabic: "خالد",
        speakerIndonesian: "Khalid",
        speakerRole: "first",
        voiceName: "Fenrir",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 3.25, endSec: 4.8 },
        arabicWithTashkeel: "السَّلامُ عَلَيْكُم .",
        arabicNoTashkeel: "السلام عليكم .",
        transliteration: "As-salāmu ʿalaykum.",
        indonesian: "Semoga keselamatan tercurah atas kalian.",
        grammarNote: "Salam pembuka baku dalam bahasa Arab yang digunakan kapan saja untuk laki-laki maupun perempuan.",
        wordBreakdown: [
          { arabic: "السَّلامُ", translit: "as-salāmu", meaning: "keselamatan" },
          { arabic: "عَلَيْكُم", translit: "ʿalaykum", meaning: "atas kalian" },
        ],
      },
      {
        id: "a-2",
        speakerArabic: "خليل",
        speakerIndonesian: "Khalil",
        speakerRole: "second",
        voiceName: "Charon",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 5.35, endSec: 7.3 },
        arabicWithTashkeel: "وَعَلَيْكُمُ السَّلام .",
        arabicNoTashkeel: "وعليكم السلام .",
        transliteration: "Wa ʿalaykumu s-salām.",
        indonesian: "Dan atas kalian juga keselamatan.",
        grammarNote: "Jawaban sopan yang baku untuk membalas ucapan As-salāmu ʿalaykum.",
        wordBreakdown: [
          { arabic: "وَ", translit: "wa", meaning: "dan" },
          { arabic: "عَلَيْكُمُ", translit: "ʿalaykumu", meaning: "atas kalian" },
          { arabic: "السَّلام", translit: "as-salām", meaning: "keselamatan" },
        ],
      },
      {
        id: "a-3",
        speakerArabic: "خالد",
        speakerIndonesian: "Khalid",
        speakerRole: "first",
        voiceName: "Fenrir",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 8.75, endSec: 12.05 },
        arabicWithTashkeel: "اِسمي خالد ، ما اسمُك ؟",
        arabicNoTashkeel: "اسمي خالد ، ما اسمك ؟",
        transliteration: "Ismī Khālid, mā smuka?",
        indonesian: "Namaku Khalid, siapa namamu?",
        grammarNote: "Menggunakan akhiran اسمُكَ (-ka dengan harakat Fathah) saat bertanya kepada lawan bicara laki-laki.",
        highlightToken: "اسمُك",
        wordBreakdown: [
          { arabic: "اِسمي", translit: "ismī", meaning: "namaku" },
          { arabic: "خالد", translit: "Khālid", meaning: "Khalid" },
          { arabic: "ما", translit: "mā", meaning: "siapa / apa" },
          { arabic: "اسمُك", translit: "ismuka", meaning: "namamu (lk.)" },
        ],
      },
      {
        id: "a-4",
        speakerArabic: "خليل",
        speakerIndonesian: "Khalil",
        speakerRole: "second",
        voiceName: "Charon",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 12.65, endSec: 14.1 },
        arabicWithTashkeel: "اِسمي خليل .",
        arabicNoTashkeel: "اسمي خليل .",
        transliteration: "Ismī Khalīl.",
        indonesian: "Namaku Khalil.",
        grammarNote: "Tambahkan akhiran kepunyaan ـي (-ī) pada kata اِسْم (ism) untuk menyatakan 'namaku'.",
        wordBreakdown: [
          { arabic: "اِسمي", translit: "ismī", meaning: "namaku" },
          { arabic: "خليل", translit: "Khalīl", meaning: "Khalil" },
        ],
      },
      {
        id: "a-5",
        speakerArabic: "خالد",
        speakerIndonesian: "Khalid",
        speakerRole: "first",
        voiceName: "Fenrir",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 15.55, endSec: 16.85 },
        arabicWithTashkeel: "كَيْفَ حالُك ؟",
        arabicNoTashkeel: "كيف حالك ؟",
        transliteration: "Kayfa ḥāluka?",
        indonesian: "Bagaimana kabarmu?",
        grammarNote: "Akhiran ـكَ (-ka) menunjukkan bahwa Anda sedang menyapa seorang laki-laki.",
        highlightToken: "حالُك",
        wordBreakdown: [
          { arabic: "كَيْفَ", translit: "kayfa", meaning: "bagaimana" },
          { arabic: "حالُك", translit: "ḥāluka", meaning: "kabarmu (lk.)" },
        ],
      },
      {
        id: "a-6",
        speakerArabic: "خليل",
        speakerIndonesian: "Khalil",
        speakerRole: "second",
        voiceName: "Charon",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 17.35, endSec: 22.65 },
        arabicWithTashkeel: "بِخَيْرٍ ، وَالحَمْدُ لله . وَكَيْفَ حالُك أَنْتَ ؟",
        arabicNoTashkeel: "بخير ، والحمد لله . وكيف حالك أنت ؟",
        transliteration: "Bi-khayrin, wal-ḥamdu lillāh. Wa kayfa ḥāluka anta?",
        indonesian: "Baik, segala puji bagi Allah. Dan bagaimana kabarmu?",
        grammarNote: "Penambahan أَنْتَ (anta — 'kamu' laki-laki) menegaskan pertanyaan balik secara sopan.",
        highlightToken: "أَنْتَ",
        wordBreakdown: [
          { arabic: "بِخَيْرٍ", translit: "bi-khayrin", meaning: "baik-baik saja" },
          { arabic: "وَالحَمْدُ", translit: "wal-ḥamdu", meaning: "dan segala puji" },
          { arabic: "لله", translit: "lillāh", meaning: "bagi Allah" },
          { arabic: "وَكَيْفَ", translit: "wa kayfa", meaning: "dan bagaimana" },
          { arabic: "حالُك", translit: "ḥāluka", meaning: "kabarmu (lk.)" },
          { arabic: "أَنْتَ", translit: "anta", meaning: "kamu (lk.)" },
        ],
      },
      {
        id: "a-7",
        speakerArabic: "خالد",
        speakerIndonesian: "Khalid",
        speakerRole: "first",
        voiceName: "Fenrir",
        audioClip: { src: HIWAR_1_AUDIO, startSec: 23.8, endSec: 27.1 },
        arabicWithTashkeel: "بِخَيْرٍ ، وَالحَمْدُ لله .",
        arabicNoTashkeel: "بخير ، والحمد لله .",
        transliteration: "Bi-khayrin, wal-ḥamdu lillāh.",
        indonesian: "Baik, segala puji bagi Allah.",
        grammarNote: "Ungkapan syukur yang sama berlaku bagi penutur laki-laki maupun perempuan.",
        wordBreakdown: [
          { arabic: "بِخَيْرٍ", translit: "bi-khayrin", meaning: "baik-baik saja" },
          { arabic: "وَالحَمْدُ", translit: "wal-ḥamdu", meaning: "dan pujian" },
          { arabic: "لله", translit: "lillāh", meaning: "milik Allah" },
        ],
      },
    ],
  },
  B: {
    id: "B",
    titleArabic: "الْحِوَارُ الْأَوَّلُ ( ب )",
    instructionArabic: "أُنْظُرْ وَاسْتَمِعْ وَأَعِدْ",
    titleIndonesian: "Percakapan Pertama (ب) — Muannats (Perempuan)",
    gender: "feminine",
    genderLabelArabic: "لِلْمُؤَنَّثِ",
    genderLabelIndonesian: "Bentuk muannats",
    imagePath: "/assets/aistudio/crops/hiwar_b_khawlah_khadijah.jpg",
    imageAlt: "Foto percakapan Khawlah dan Khadijah saling menyapa dengan berjabat tangan",
    fullAudioSrc: HIWAR_2_AUDIO,
    speakers: {
      first: { arabic: "خولة", indonesian: "Khawlah", voice: "Kore" },
      second: { arabic: "خديجة", indonesian: "Khadijah", voice: "Zephyr" },
    },
    lines: [
      {
        id: "b-1",
        speakerArabic: "خولة",
        speakerIndonesian: "Khawlah",
        speakerRole: "first",
        voiceName: "Kore",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 4.25, endSec: 6.0 },
        arabicWithTashkeel: "السَّلامُ عَلَيْكُم .",
        arabicNoTashkeel: "السلام عليكم .",
        transliteration: "As-salāmu ʿalaykum.",
        indonesian: "Semoga keselamatan tercurah atas kalian.",
        grammarNote: "Salam pembuka yang sama persis antara Percakapan (أ) dan Percakapan (ب).",
        wordBreakdown: [
          { arabic: "السَّلامُ", translit: "as-salāmu", meaning: "keselamatan" },
          { arabic: "عَلَيْكُم", translit: "ʿalaykum", meaning: "atas kalian" },
        ],
      },
      {
        id: "b-2",
        speakerArabic: "خديجة",
        speakerIndonesian: "Khadijah",
        speakerRole: "second",
        voiceName: "Zephyr",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 6.5, endSec: 8.3 },
        arabicWithTashkeel: "وَعَلَيْكُمُ السَّلام .",
        arabicNoTashkeel: "وعليكم السلام .",
        transliteration: "Wa ʿalaykumu s-salām.",
        indonesian: "Dan atas kalian juga keselamatan.",
        grammarNote: "Balasan salam yang sama dan penuh kesantunan.",
        wordBreakdown: [
          { arabic: "وَ", translit: "wa", meaning: "dan" },
          { arabic: "عَلَيْكُمُ", translit: "ʿalaykumu", meaning: "atas kalian" },
          { arabic: "السَّلام", translit: "as-salām", meaning: "keselamatan" },
        ],
      },
      {
        id: "b-3",
        speakerArabic: "خولة",
        speakerIndonesian: "Khawlah",
        speakerRole: "first",
        voiceName: "Kore",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 8.85, endSec: 11.05 },
        arabicWithTashkeel: "اِسمي خولة ، ما اسمُكِ ؟",
        arabicNoTashkeel: "اسمي خولة ، ما اسمك ؟",
        transliteration: "Ismī Khawlah, mā smuki?",
        indonesian: "Namaku Khawlah, siapa namamu?",
        grammarNote: "Perhatikan harakat Kasrah di bawah huruf ك: اسمُكِ (-ki) ditujukan kepada lawan bicara perempuan.",
        highlightToken: "اسمُكِ",
        wordBreakdown: [
          { arabic: "اِسمي", translit: "ismī", meaning: "namaku" },
          { arabic: "خولة", translit: "Khawlah", meaning: "Khawlah" },
          { arabic: "ما", translit: "mā", meaning: "siapa / apa" },
          { arabic: "اسمُكِ", translit: "ismuki", meaning: "namamu (pr.)" },
        ],
      },
      {
        id: "b-4",
        speakerArabic: "خديجة",
        speakerIndonesian: "Khadijah",
        speakerRole: "second",
        voiceName: "Zephyr",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 11.52, endSec: 13.05 },
        arabicWithTashkeel: "اِسمي خديجة .",
        arabicNoTashkeel: "اسمي خديجة .",
        transliteration: "Ismī Khadījah.",
        indonesian: "Namaku Khadijah.",
        grammarNote: "Bentuk orang pertama 'namaku' (اِسمي) tetap sama untuk laki-laki dan perempuan.",
        wordBreakdown: [
          { arabic: "اِسمي", translit: "ismī", meaning: "namaku" },
          { arabic: "خديجة", translit: "Khadījah", meaning: "Khadijah" },
        ],
      },
      {
        id: "b-5",
        speakerArabic: "خولة",
        speakerIndonesian: "Khawlah",
        speakerRole: "first",
        voiceName: "Kore",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 13.38, endSec: 14.62 },
        arabicWithTashkeel: "كَيْفَ حالُكِ ؟",
        arabicNoTashkeel: "كيف حالك ؟",
        transliteration: "Kayfa ḥāluki?",
        indonesian: "Bagaimana kabarmu?",
        grammarNote: "Harakat Kasrah (ـِ) pada كِ (-ki) menandai sapaan tunggal untuk perempuan.",
        highlightToken: "حالُكِ",
        wordBreakdown: [
          { arabic: "كَيْفَ", translit: "kayfa", meaning: "bagaimana" },
          { arabic: "حالُكِ", translit: "ḥāluki", meaning: "kabarmu (pr.)" },
        ],
      },
      {
        id: "b-6",
        speakerArabic: "خديجة",
        speakerIndonesian: "Khadijah",
        speakerRole: "second",
        voiceName: "Zephyr",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 14.95, endSec: 20.15 },
        arabicWithTashkeel: "بِخَيْرٍ ، وَالحَمْدُ لله . وَكَيْفَ حالُكِ أَنْتِ ؟",
        arabicNoTashkeel: "بخير ، والحمد لله . وكيف حالك أنت ؟",
        transliteration: "Bi-khayrin, wal-ḥamdu lillāh. Wa kayfa ḥāluki anti?",
        indonesian: "Baik, segala puji bagi Allah. Dan bagaimana kabarmu?",
        grammarNote: "Menggunakan أَنْتِ (anti — 'kamu' perempuan) dengan harakat Kasrah di bawah huruf ت terakhir.",
        highlightToken: "أَنْتِ",
        wordBreakdown: [
          { arabic: "بِخَيْرٍ", translit: "bi-khayrin", meaning: "baik-baik saja" },
          { arabic: "وَالحَمْدُ", translit: "wal-ḥamdu", meaning: "dan segala puji" },
          { arabic: "لله", translit: "lillāh", meaning: "bagi Allah" },
          { arabic: "وَكَيْفَ", translit: "wa kayfa", meaning: "dan bagaimana" },
          { arabic: "حالُكِ", translit: "ḥāluki", meaning: "kabarmu (pr.)" },
          { arabic: "أَنْتِ", translit: "anti", meaning: "kamu (pr.)" },
        ],
      },
      {
        id: "b-7",
        speakerArabic: "خولة",
        speakerIndonesian: "Khawlah",
        speakerRole: "first",
        voiceName: "Kore",
        audioClip: { src: HIWAR_2_AUDIO, startSec: 20.28, endSec: 22.85 },
        arabicWithTashkeel: "بِخَيْرٍ ، وَالحَمْدُ لله .",
        arabicNoTashkeel: "بخير ، والحمد لله .",
        transliteration: "Bi-khayrin, wal-ḥamdu lillāh.",
        indonesian: "Baik, segala puji bagi Allah.",
        grammarNote: "Ungkapan penutup yang santun penuh rasa syukur.",
        wordBreakdown: [
          { arabic: "بِخَيْرٍ", translit: "bi-khayrin", meaning: "baik-baik saja" },
          { arabic: "وَالحَمْدُ", translit: "wal-ḥamdu", meaning: "dan pujian" },
          { arabic: "لله", translit: "lillāh", meaning: "milik Allah" },
        ],
      },
    ],
  },
};

export const VOCAB_PAIRS: VocabPair[] = [
  {
    id: "v-how-are-you",
    conceptIndonesian: 'Menanyakan "Bagaimana kabarmu?"',
    grammarRule: "Kata حال (ḥāl) menerima akhiran -ka (mudzakkar) atau -ki (muannats).",
    masculine: {
      arabic: "كَيْفَ حالُك ؟",
      transliteration: "Kayfa ḥāluka?",
      indonesian: "Bagaimana kabarmu? (untuk laki-laki)",
      endingMark: "ـكَ (-ka)",
      voiceName: "Fenrir",
      audioClip: { src: MUFRODAT_1_AUDIO },
      imagePath: "/assets/aistudio/crops/vocab_kaifa_haluka.jpg",
      imageAlt: "Dua pria duduk berbincang menanyakan kabar",
    },
    feminine: {
      arabic: "كَيْفَ حالُكِ ؟",
      transliteration: "Kayfa ḥāluki?",
      indonesian: "Bagaimana kabarmu? (untuk perempuan)",
      endingMark: "ـكِ (-ki)",
      voiceName: "Kore",
      audioClip: { src: MUFRODAT_4_AUDIO },
      imagePath: "/assets/aistudio/crops/vocab_kaifa_haluki.jpg",
      imageAlt: "Dua wanita berjabat tangan menanyakan kabar",
    },
  },
  {
    id: "v-you",
    conceptIndonesian: 'Kata ganti "Kamu" (tunggal)',
    grammarRule: "Ejaan huruf konsonannya sama persis (أنت); hanya harakat akhir yang membedakan gender.",
    masculine: {
      arabic: "أَنْتَ",
      transliteration: "Anta",
      indonesian: "Kamu (laki-laki tunggal)",
      endingMark: "تَ (-ta)",
      voiceName: "Charon",
      imagePath: "/assets/aistudio/crops/vocab_anta.jpg",
      imageAlt: "Seorang pria menunjuk lawan bicara pria untuk kata anta",
    },
    feminine: {
      arabic: "أَنْتِ",
      transliteration: "Anti",
      indonesian: "Kamu (perempuan tunggal)",
      endingMark: "تِ (-ti)",
      voiceName: "Zephyr",
      imagePath: "/assets/aistudio/crops/vocab_anti.jpg",
      imageAlt: "Seorang wanita menunjuk lawan bicara wanita untuk kata anti",
    },
  },
  {
    id: "v-what-name",
    conceptIndonesian: 'Menanyakan "Siapa namamu?"',
    grammarRule: "Menggabungkan ما (apa/siapa) + اسم (nama) + akhiran milik ـك (-mu).",
    masculine: {
      arabic: "ما اسمُك ؟",
      transliteration: "Mā smuka?",
      indonesian: "Siapa namamu? (untuk laki-laki)",
      endingMark: "ـكُ (-ka)",
      voiceName: "Fenrir",
      audioClip: { src: HIWAR_1_AUDIO, startSec: 11.1, endSec: 11.95 },
      imagePath: "/assets/aistudio/crops/vocab_masmuka.jpg",
      imageAlt: "Dua pria duduk di sofa saling berkenalan menanyakan nama",
    },
    feminine: {
      arabic: "ما اسمُكِ ؟",
      transliteration: "Mā smuki?",
      indonesian: "Siapa namamu? (untuk perempuan)",
      endingMark: "ـكِ (-ki)",
      voiceName: "Kore",
      audioClip: { src: MUFRODAT_6_AUDIO },
      imagePath: "/assets/aistudio/crops/vocab_masmuki.jpg",
      imageAlt: "Dua wanita duduk saling berkenalan menanyakan nama",
    },
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: "q1",
    promptIndonesian: "Dengarkan audio berikut, lalu pilih ungkapan Arab yang sesuai.",
    audioText: "كَيْفَ حالُك ؟",
    audioVoice: "Fenrir",
    audioClip: { src: MUFRODAT_1_AUDIO },
    options: [
      { id: "opt-a", arabic: "كَيْفَ حالُك ؟", indonesian: "Bagaimana kabarmu? (laki-laki)" },
      { id: "opt-b", arabic: "كَيْفَ حالُكِ ؟", indonesian: "Bagaimana kabarmu? (perempuan)" },
      { id: "opt-c", arabic: "ما اسمُك ؟", indonesian: "Siapa namamu? (laki-laki)" },
    ],
    correctOptionId: "opt-a",
    explanation: "Harakat Fathah (-a) di akhir kata حالُكَ menunjukkan sapaan untuk laki-laki: 'Kayfa ḥāluka?'.",
  },
  {
    id: "q2",
    promptIndonesian: "Dengarkan audio berikut dengan saksama dan tentukan tulisan yang tepat.",
    audioText: "كَيْفَ حالُكِ ؟",
    audioVoice: "Kore",
    audioClip: { src: MUFRODAT_4_AUDIO },
    options: [
      { id: "opt-a", arabic: "كَيْفَ حالُك ؟", indonesian: "Kayfa ḥāluka? (mudzakkar)" },
      { id: "opt-b", arabic: "كَيْفَ حالُكِ ؟", indonesian: "Kayfa ḥāluki? (muannats)" },
      { id: "opt-c", arabic: "ما اسمُكِ ؟", indonesian: "Mā smuki? (muannats)" },
    ],
    correctOptionId: "opt-b",
    explanation: "Harakat Kasrah (-i) pada huruf كِ di akhir حالُكِ menandai sapaan tunggal untuk perempuan.",
  },
  {
    id: "q3",
    promptIndonesian: "Dengarkan pertanyaan nama berikut, apakah ditujukan kepada laki-laki atau perempuan?",
    audioText: "ما اسمُك ؟",
    audioVoice: "Fenrir",
    audioClip: { src: HIWAR_1_AUDIO, startSec: 11.1, endSec: 11.95 },
    options: [
      { id: "opt-a", arabic: "ما اسمُك ؟ (لِلْمُذَكَّرِ)", indonesian: "Siapa namamu? — Laki-laki (Mā smuka?)" },
      { id: "opt-b", arabic: "ما اسمُكِ ؟ (لِلْمُؤَنَّثِ)", indonesian: "Siapa namamu? — Perempuan (Mā smuki?)" },
      { id: "opt-c", arabic: "اِسمي خليل .", indonesian: "Namaku Khalil." },
    ],
    correctOptionId: "opt-a",
    explanation: "Bunyi akhiran -ka pada اسمُكَ menandakan pertanyaan ditujukan kepada lawan bicara laki-laki.",
  },
  {
    id: "q4",
    promptIndonesian: "Dengarkan audio pertanyaan berikut dan pilih tulisan Arab yang cocok.",
    audioText: "ما اسمُكِ ؟",
    audioVoice: "Kore",
    audioClip: { src: MUFRODAT_6_AUDIO },
    options: [
      { id: "opt-a", arabic: "ما اسمُك ؟", indonesian: "Siapa namamu? (laki-laki)" },
      { id: "opt-b", arabic: "ما اسمُكِ ؟", indonesian: "Siapa namamu? (perempuan)" },
      { id: "opt-c", arabic: "كَيْفَ حالُكِ ؟", indonesian: "Bagaimana kabarmu? (perempuan)" },
    ],
    correctOptionId: "opt-b",
    explanation: "Akhiran -ki (Kasrah di bawah كِ) pada ما اسمُكِ ؟ digunakan saat menanyakan nama kepada perempuan.",
  },
  {
    id: "q5",
    promptIndonesian: "Dengarkan kalimat perkenalan dari percakapan pertama (أ) berikut.",
    audioText: "اِسمي خالد ، ما اسمُك ؟",
    audioVoice: "Fenrir",
    audioClip: { src: HIWAR_1_AUDIO, startSec: 8.75, endSec: 12.05 },
    options: [
      { id: "opt-a", arabic: "اِسمي خالد ، ما اسمُك ؟", indonesian: "Namaku Khalid, siapa namamu? (lk.)" },
      { id: "opt-b", arabic: "اِسمي خولة ، ما اسمُكِ ؟", indonesian: "Namaku Khawlah, siapa namamu? (pr.)" },
      { id: "opt-c", arabic: "اِسمي خليل .", indonesian: "Namaku Khalil." },
    ],
    correctOptionId: "opt-a",
    explanation: "Pada rekaman terdengar Khalid memperkenalkan diri ('Ismī Khālid') lalu bertanya 'Mā smuka?'.",
  },
  {
    id: "q6",
    promptIndonesian: "Dengarkan balasan salam berikut dan pilih kalimat yang sesuai.",
    audioText: "وَعَلَيْكُمُ السَّلام .",
    audioVoice: "Charon",
    audioClip: { src: HIWAR_1_AUDIO, startSec: 5.35, endSec: 7.3 },
    options: [
      { id: "opt-a", arabic: "السَّلامُ عَلَيْكُم .", indonesian: "Semoga keselamatan atas kalian." },
      { id: "opt-b", arabic: "وَعَلَيْكُمُ السَّلام .", indonesian: "Dan atas kalian juga keselamatan." },
      { id: "opt-c", arabic: "بِخَيْرٍ ، وَالحَمْدُ لله .", indonesian: "Baik, segala puji bagi Allah." },
    ],
    correctOptionId: "opt-b",
    explanation: "Audio yang diputar diawali kata 'wa' (وَ), yakni balasan salam: وَعَلَيْكُمُ السَّلام.",
  },
  {
    id: "q7",
    promptIndonesian: "Dengarkan kalimat dari percakapan pertama (ب) ini dan identifikasi bentuknya.",
    audioText: "بِخَيْرٍ ، وَالحَمْدُ لله . وَكَيْفَ حالُكِ أَنْتِ ؟",
    audioVoice: "Zephyr",
    audioClip: { src: HIWAR_2_AUDIO, startSec: 14.95, endSec: 20.15 },
    options: [
      { id: "opt-a", arabic: "بِخَيْرٍ ، وَالحَمْدُ لله . وَكَيْفَ حالُك أَنْتَ ؟", indonesian: "Bentuk mudzakkar (laki-laki)" },
      { id: "opt-b", arabic: "بِخَيْرٍ ، وَالحَمْدُ لله . وَكَيْفَ حالُكِ أَنْتِ ؟", indonesian: "Bentuk muannats (perempuan)" },
      { id: "opt-c", arabic: "بِخَيْرٍ ، وَالحَمْدُ لله .", indonesian: "Hanya menjawab kabar baik" },
    ],
    correctOptionId: "opt-b",
    explanation: "Terdengar akhiran -ki dan kata ganti أَنْتِ (anti), yang merupakan bentuk muannats untuk perempuan.",
  },
  {
    id: "q8",
    promptIndonesian: "Dengarkan kata ganti tunggal berikut dan tentukan apakah untuk laki-laki atau perempuan.",
    audioText: "أَنْتِ",
    audioVoice: "Zephyr",
    options: [
      { id: "opt-a", arabic: "أَنْتَ (لِلْمُذَكَّرِ)", indonesian: "Kamu — Laki-laki (Anta)" },
      { id: "opt-b", arabic: "أَنْتِ (لِلْمُؤَنَّثِ)", indonesian: "Kamu — Perempuan (Anti)" },
      { id: "opt-c", arabic: "اِسمي", indonesian: "Namaku (Ismī)" },
    ],
    correctOptionId: "opt-b",
    explanation: "أَنْتِ diakhiri bunyi Kasrah (-i), sehingga merupakan kata ganti 'kamu' untuk perempuan.",
  },
];
