import React, { useState } from "react";
import { Volume2, Image as ImageIcon } from "lucide-react";
import { VOCAB_PAIRS, stripArabicTashkeel } from "../data/lessonData";
import { audioEngine, AudioClipSegment, VoiceName } from "../utils/audioPlayer";

export const VocabularyMatrix: React.FC = () => {
  const [activeCardKey, setActiveCardKey] = useState<string | null>(null);
  const [showTashkeel, setShowTashkeel] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const playVocab = async (
    key: string,
    text: string,
    voiceName: VoiceName,
    clip?: AudioClipSegment
  ) => {
    setActiveCardKey(key);
    await audioEngine.play({
      text,
      voiceName,
      slow: true,
      clip,
      onEnd: () => setActiveCardKey(null),
      onError: () => setActiveCardKey(null),
    });
  };

  return (
    <section id="vocabulary" className="py-12 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-emerald-700">
              Penyajian Kosakata · الْمُفْرَدَاتُ : الْعَرْضُ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
              Ungkapan Inti &amp; Penyesuaian Gender
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowTashkeel((v) => !v)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tanda Harakat: {showTashkeel ? "Tampil" : "Sembunyi"}
            </button>
            <p dir="rtl" className="font-arabic text-2xl font-bold text-slate-800">
              أُنْظُرْ وَاسْتَمِعْ وَأَعِدْ
            </p>
          </div>
        </div>

        {/* Column Headers */}
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-2 pb-3 text-xs font-semibold text-slate-500">
          <div className="col-span-3">Konsep &amp; Kaidah</div>
          <div className="col-span-4 text-right text-blue-700">
            Mudzakkar · لِلْمُذَكَّرِ (Untuk laki-laki)
          </div>
          <div className="col-span-1 text-center">vs.</div>
          <div className="col-span-4 text-right text-rose-800">
            Muannats · لِلْمُؤَنَّثِ (Untuk perempuan)
          </div>
        </div>

        {/* Paired Vocabulary Rows */}
        <div className="space-y-4">
          {VOCAB_PAIRS.map((pair) => {
            const mascKey = `${pair.id}-m`;
            const femKey = `${pair.id}-f`;
            const isMascPlaying = activeCardKey === mascKey;
            const isFemPlaying = activeCardKey === femKey;

            return (
              <div
                key={pair.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch bg-slate-50/70 border border-slate-200 rounded-xl p-4"
              >
                {/* Concept description */}
                <div className="md:col-span-3 flex flex-col justify-center">
                  <h3 className="text-base font-semibold text-slate-900">
                    {pair.conceptIndonesian}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 mt-1">
                    {pair.grammarRule}
                  </p>
                </div>

                {/* Masculine Card with Photo */}
                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={() =>
                      playVocab(
                        mascKey,
                        pair.masculine.arabic,
                        pair.masculine.voiceName,
                        pair.masculine.audioClip
                      )
                    }
                    className={`w-full h-full text-right bg-white border rounded-xl p-3 transition-colors cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isMascPlaying
                        ? "border-blue-600 bg-blue-50/40"
                        : "border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 relative">
                      {!failedImages[mascKey] ? (
                        <img
                          src={pair.masculine.imagePath}
                          alt={pair.masculine.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [mascKey]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div dir="rtl" className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-blue-700 font-medium mb-1">
                        <div className="flex items-center gap-1.5">
                          <span>المُذَكَّر</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr">{pair.masculine.endingMark}</span>
                        </div>
                        <span
                          className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${
                            isMascPlaying
                              ? "bg-blue-700 text-white border-blue-700"
                              : "bg-slate-50 text-blue-700 border-slate-200"
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <p className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900">
                        {showTashkeel
                          ? pair.masculine.arabic
                          : stripArabicTashkeel(pair.masculine.arabic)}
                      </p>
                      <p dir="ltr" className="text-xs text-slate-600 mt-1 truncate">
                        <span className="italic">{pair.masculine.transliteration}</span>
                        {" · "}
                        <span>{pair.masculine.indonesian}</span>
                      </p>
                    </div>
                  </button>
                </div>

                {/* Divider / Contrast marker */}
                <div className="hidden md:flex md:col-span-1 items-center justify-center text-xs font-mono text-slate-400">
                  ـَ / ـِ
                </div>

                {/* Feminine Card with Photo */}
                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={() =>
                      playVocab(
                        femKey,
                        pair.feminine.arabic,
                        pair.feminine.voiceName,
                        pair.feminine.audioClip
                      )
                    }
                    className={`w-full h-full text-right bg-white border rounded-xl p-3 transition-colors cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 ${
                      isFemPlaying
                        ? "border-rose-700 bg-rose-50/40"
                        : "border-slate-200 hover:border-rose-300"
                    }`}
                  >
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 relative">
                      {!failedImages[femKey] ? (
                        <img
                          src={pair.feminine.imagePath}
                          alt={pair.feminine.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [femKey]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div dir="rtl" className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-rose-800 font-medium mb-1">
                        <div className="flex items-center gap-1.5">
                          <span>المُؤَنَّث</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr">{pair.feminine.endingMark}</span>
                        </div>
                        <span
                          className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${
                            isFemPlaying
                              ? "bg-rose-800 text-white border-rose-800"
                              : "bg-slate-50 text-rose-800 border-slate-200"
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <p className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900">
                        {showTashkeel
                          ? pair.feminine.arabic
                          : stripArabicTashkeel(pair.feminine.arabic)}
                      </p>
                      <p dir="ltr" className="text-xs text-slate-600 mt-1 truncate">
                        <span className="italic">{pair.feminine.transliteration}</span>
                        {" · "}
                        <span>{pair.feminine.indonesian}</span>
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Grammar Takeaway Strip */}
        <div
          id="grammar-compare"
          className="mt-8 bg-slate-50 border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Bagaimana Harakat Akhir Membedakan Gender dalam Sapaan Arab
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Pada tulisan Arab sehari-hari tanpa harakat, kata{" "}
              <span dir="rtl" className="font-arabic text-lg font-bold text-slate-900 mx-1">
                أنت
              </span>{" "}
              dan{" "}
              <span dir="rtl" className="font-arabic text-lg font-bold text-slate-900 mx-1">
                ما اسمك
              </span>{" "}
              tampak identik. Harakat pendek di akhir kata saat diucapkanlah yang membedakan apakah Anda menyapa laki-laki atau perempuan.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <p className="text-xs font-semibold text-blue-700">
                Mudzakkar · Fathah (ـَ)
              </p>
              <p dir="rtl" className="font-arabic text-2xl font-bold text-slate-900 mt-1">
                أَنْتَ · حالُكَ · اسمُكَ
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Diakhiri bunyi vokal <strong>-a</strong> yang jelas (-ta, -ka).
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <p className="text-xs font-semibold text-rose-800">
                Muannats · Kasrah (ـِ)
              </p>
              <p dir="rtl" className="font-arabic text-2xl font-bold text-slate-900 mt-1">
                أَنْتِ · حالُكِ · اسمُكِ
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Diakhiri bunyi vokal <strong>-i</strong> yang jelas (-ti, -ki).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
