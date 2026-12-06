import React, { useState } from "react";
import { Volume2, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { PRACTICE_QUESTIONS } from "../data/lessonData";
import { audioEngine, AudioClipSegment } from "../utils/audioPlayer";

export const PracticeLab: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [playingQuizId, setPlayingQuizId] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(false);

  const playQuizAudio = async (
    qId: string,
    text: string,
    voice: "Fenrir" | "Charon" | "Kore" | "Zephyr",
    clip?: AudioClipSegment
  ) => {
    setPlayingQuizId(qId);
    await audioEngine.play({
      text,
      voiceName: voice,
      slow: slowMode,
      clip,
      onEnd: () => setPlayingQuizId(null),
      onError: () => setPlayingQuizId(null),
    });
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = PRACTICE_QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctOptionId ? 1 : 0);
  }, 0);

  return (
    <section id="practice" className="py-12 border-t border-slate-200 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-emerald-700">
              Latihan Mendengarkan · اِسْتَمِعْ وَاخْتَرْ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
              Uji Pendengaran Percakapan &amp; Kosakata
            </h2>
          </div>
          <p dir="rtl" className="font-arabic text-2xl font-bold text-slate-800">
            اِسْتَمِعْ وَأَجِبْ
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          {/* Practice Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <p className="text-sm text-slate-600">
              Putar audio di setiap soal, lalu pilih tulisan Arab yang sesuai dengan bunyi dan bentuk gendernya.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSlowMode((v) => !v)}
                aria-pressed={slowMode}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  slowMode
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Tempo: {slowMode ? "0.75x Pelan" : "1.0x Normal"}
              </button>

              <span className="text-sm font-semibold text-slate-800 tabular-nums">
                Skor: {correctCount} / {PRACTICE_QUESTIONS.length}
              </span>

              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.stop();
                    setPlayingQuizId(null);
                    setAnswers({});
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi
                </button>
              )}
            </div>
          </div>

          {/* Listening Questions List */}
          <div className="mt-6 space-y-6">
            {PRACTICE_QUESTIONS.map((q, qIdx) => {
              const selectedId = answers[q.id];
              const isAnswered = Boolean(selectedId);
              const isCorrect = selectedId === q.correctOptionId;

              return (
                <div
                  key={q.id}
                  className="pb-6 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        Soal 0{qIdx + 1} · Latihan Mendengarkan
                      </p>
                      <p className="text-sm font-medium text-slate-900 mt-1">
                        {q.promptIndonesian}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        playQuizAudio(q.id, q.audioText, q.audioVoice, q.audioClip)
                      }
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        playingQuizId === q.id
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      {playingQuizId === q.id ? "Sedang diputar..." : "Dengarkan Audio"}
                    </button>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {q.options.map((opt) => {
                      const isPicked = selectedId === opt.id;
                      const isRightOpt = opt.id === q.correctOptionId;

                      let cardStyle =
                        "bg-white border-slate-200 hover:border-slate-300 text-slate-900";
                      if (isAnswered) {
                        if (isRightOpt) {
                          cardStyle =
                            "bg-emerald-50 border-emerald-600 text-emerald-950";
                        } else if (isPicked && !isRightOpt) {
                          cardStyle = "bg-rose-50 border-rose-500 text-rose-950";
                        } else {
                          cardStyle = "bg-slate-50 border-slate-200 text-slate-500";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          className={`p-3.5 border rounded-lg text-right transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${cardStyle}`}
                        >
                          <p dir="rtl" className="font-arabic text-xl font-bold">
                            {opt.arabic}
                          </p>
                          <p dir="ltr" className="text-xs mt-1 text-left opacity-85">
                            {opt.indonesian}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`mt-3 p-3 rounded-lg border text-xs flex items-start gap-2 ${
                        isCorrect
                          ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                          : "bg-rose-50/70 border-rose-200 text-rose-900"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="font-semibold">
                          {isCorrect ? "Benar: " : "Perlu ditinjau: "}
                        </span>
                        <span>{q.explanation}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
