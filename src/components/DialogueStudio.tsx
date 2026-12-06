import React, { useEffect, useRef, useState } from "react";
import {
  Volume2,
  Play,
  Square,
  SkipForward,
  SkipBack,
  Mic,
  RotateCcw,
  Check,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import {
  DIALOGUE_LESSONS,
  DialogueLine,
  DialogueLesson,
} from "../data/lessonData";
import { audioEngine } from "../utils/audioPlayer";

type ViewMode = "A" | "B" | "compare";
type RoleplayMode = "both" | "mute-first" | "mute-second";

interface DialogueStudioProps {
  guidedTrigger: number;
}

export const DialogueStudio: React.FC<DialogueStudioProps> = ({ guidedTrigger }) => {
  const [viewMode, setViewMode] = useState<ViewMode>("A");
  const [showTashkeel, setShowTashkeel] = useState(true);
  const [showTranslit, setShowTranslit] = useState(true);
  const [showIndonesian, setShowIndonesian] = useState(true);
  const [slowSpeed, setSlowSpeed] = useState(false);
  const [roleplayMode, setRoleplayMode] = useState<RoleplayMode>("both");

  const [selectedLineId, setSelectedLineId] = useState<string>("a-1");
  const [playingLineId, setPlayingLineId] = useState<string | null>(null);
  const [loadingLineId, setLoadingLineId] = useState<string | null>(null);
  const [practicedIds, setPracticedIds] = useState<Set<string>>(() => new Set());
  const [audioError, setAudioError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  // Guided Listen & Repeat sequence state
  const [sequenceMode, setSequenceMode] = useState<"idle" | "continuous" | "repeat-wait">("idle");
  const [repeatCountdown, setRepeatCountdown] = useState<number>(0);
  const sequenceRef = useRef<{ active: boolean; mode: "continuous" | "repeat-wait" }>({
    active: false,
    mode: "continuous",
  });

  // Voice Recorder state for "أَعِدْ" (Repeat aloud)
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recorderError, setRecorderError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const activeLesson: DialogueLesson =
    viewMode === "B" ? DIALOGUE_LESSONS.B : DIALOGUE_LESSONS.A;

  const activeLine: DialogueLine =
    activeLesson.lines.find((l) => l.id === selectedLineId) ??
    DIALOGUE_LESSONS.B.lines.find((l) => l.id === selectedLineId) ??
    activeLesson.lines[0];

  const stopSequence = () => {
    sequenceRef.current.active = false;
    setSequenceMode("idle");
    setRepeatCountdown(0);
    setPlayingLineId(null);
    setLoadingLineId(null);
    audioEngine.stop();
  };

  useEffect(() => {
    return () => {
      sequenceRef.current.active = false;
      audioEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (guidedTrigger > 0) {
      if (viewMode === "compare") {
        setViewMode("A");
      }
      startGuidedSequence("repeat-wait", viewMode === "B" ? DIALOGUE_LESSONS.B : DIALOGUE_LESSONS.A);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guidedTrigger]);

  const handleModeChange = (mode: ViewMode) => {
    stopSequence();
    setViewMode(mode);
    if (mode === "A") setSelectedLineId("a-1");
    if (mode === "B") setSelectedLineId("b-1");
  };

  const markPracticed = (lineId: string) => {
    setPracticedIds((prev) => {
      const next = new Set(prev);
      next.add(lineId);
      return next;
    });
  };

  const playSingleLine = async (line: DialogueLine) => {
    stopSequence();
    setSelectedLineId(line.id);
    setAudioError(null);
    setLoadingLineId(line.id);

    await audioEngine.play({
      text: line.arabicWithTashkeel,
      voiceName: line.voiceName,
      slow: slowSpeed,
      clip: line.audioClip,
      onStart: () => {
        setLoadingLineId(null);
        setPlayingLineId(line.id);
      },
      onEnd: () => {
        setLoadingLineId(null);
        setPlayingLineId(null);
        markPracticed(line.id);
      },
      onError: (msg) => {
        setLoadingLineId(null);
        setPlayingLineId(null);
        setAudioError(msg);
      },
    });
  };

  const waitWithCountdown = (seconds: number): Promise<boolean> => {
    return new Promise((resolve) => {
      let remaining = seconds;
      setRepeatCountdown(remaining);
      const timer = window.setInterval(() => {
        if (!sequenceRef.current.active) {
          window.clearInterval(timer);
          setRepeatCountdown(0);
          resolve(false);
          return;
        }
        remaining -= 1;
        setRepeatCountdown(Math.max(0, remaining));
        if (remaining <= 0) {
          window.clearInterval(timer);
          resolve(true);
        }
      }, 1000);
    });
  };

  const startGuidedSequence = async (
    mode: "continuous" | "repeat-wait",
    lessonOverride?: DialogueLesson
  ) => {
    stopSequence();
    const lesson = lessonOverride ?? activeLesson;
    sequenceRef.current = { active: true, mode };
    setSequenceMode(mode);
    setAudioError(null);

    for (let i = 0; i < lesson.lines.length; i += 1) {
      if (!sequenceRef.current.active) break;
      const line = lesson.lines[i];
      setSelectedLineId(line.id);

      const isMutedForUser =
        (roleplayMode === "mute-first" && line.speakerRole === "first") ||
        (roleplayMode === "mute-second" && line.speakerRole === "second");

      if (isMutedForUser) {
        const ok = await waitWithCountdown(4);
        if (!ok) break;
        markPracticed(line.id);
        continue;
      }

      setLoadingLineId(line.id);
      await audioEngine.play({
        text: line.arabicWithTashkeel,
        voiceName: line.voiceName,
        slow: slowSpeed,
        clip: line.audioClip,
        onStart: () => {
          setLoadingLineId(null);
          setPlayingLineId(line.id);
        },
        onEnd: () => {
          setLoadingLineId(null);
          setPlayingLineId(null);
          markPracticed(line.id);
        },
        onError: (msg) => {
          setLoadingLineId(null);
          setPlayingLineId(null);
          setAudioError(msg);
        },
      });

      if (!sequenceRef.current.active) break;

      if (mode === "repeat-wait") {
        const continued = await waitWithCountdown(3);
        if (!continued) break;
      } else {
        await new Promise((r) => setTimeout(r, 450));
      }
    }

    if (sequenceRef.current.active) {
      sequenceRef.current.active = false;
      setSequenceMode("idle");
      setRepeatCountdown(0);
    }
  };

  const stepLine = (direction: -1 | 1) => {
    const idx = activeLesson.lines.findIndex((l) => l.id === selectedLineId);
    const nextIdx =
      idx === -1
        ? 0
        : Math.max(0, Math.min(activeLesson.lines.length - 1, idx + direction));
    const target = activeLesson.lines[nextIdx];
    playSingleLine(target);
  };

  const toggleRecording = async () => {
    setRecorderError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setRecorderError("Perekaman mikrofon tidak didukung oleh peramban ini.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecorderError("Izin mikrofon ditolak atau perangkat tidak tersedia.");
    }
  };

  const renderArabicText = (line: DialogueLine) => {
    const text = showTashkeel ? line.arabicWithTashkeel : line.arabicNoTashkeel;
    if (!showTashkeel || !line.highlightToken) {
      return <span>{text}</span>;
    }

    const parts = text.split(line.highlightToken);
    if (parts.length === 1) return <span>{text}</span>;

    const isMasculine = line.id.startsWith("a-");
    const highlightClass = isMasculine
      ? "text-blue-700 underline decoration-blue-300 decoration-2 underline-offset-8"
      : "text-rose-800 underline decoration-rose-300 decoration-2 underline-offset-8";

    return (
      <>
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            {part}
            {index < parts.length - 1 && (
              <span className={highlightClass}>{line.highlightToken}</span>
            )}
          </React.Fragment>
        ))}
      </>
    );
  };

  const renderDialogueCard = (lesson: DialogueLesson, compact = false) => {
    const isMasculine = lesson.gender === "masculine";
    const genderTextColor = isMasculine ? "text-blue-700" : "text-rose-800";

    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Card header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className={`text-xs font-semibold ${genderTextColor}`}>
              {lesson.titleIndonesian} · {lesson.genderLabelArabic}
            </p>
            <h3
              dir="rtl"
              className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 mt-1"
            >
              {lesson.titleArabic} :{" "}
              <span className="text-emerald-700">{lesson.instructionArabic}</span>
            </h3>
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            <span>{lesson.speakers.first.indonesian}</span>
            <span className="mx-1.5" aria-hidden="true">
              &amp;
            </span>
            <span>{lesson.speakers.second.indonesian}</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{lesson.lines.length} baris</span>
          </div>
        </div>

        {compact && !imgFailed[lesson.id] && (
          <div className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
            <img
              src={lesson.imagePath}
              alt={lesson.imageAlt}
              referrerPolicy="no-referrer"
              onError={() =>
                setImgFailed((prev) => ({ ...prev, [lesson.id]: true }))
              }
              className="w-full h-full object-cover object-top"
            />
          </div>
        )}

        {/* Lines list */}
        <div className="divide-y divide-slate-100">
          {lesson.lines.map((line, index) => {
            const isSelected = selectedLineId === line.id;
            const isPlaying = playingLineId === line.id;
            const isLoading = loadingLineId === line.id;
            const isPracticed = practicedIds.has(line.id);
            const isFirstSpeaker = line.speakerRole === "first";
            const isMutedRole =
              !compact &&
              ((roleplayMode === "mute-first" && isFirstSpeaker) ||
                (roleplayMode === "mute-second" && !isFirstSpeaker));

            return (
              <div
                key={line.id}
                onClick={() => playSingleLine(line)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    playSingleLine(line);
                  }
                }}
                aria-label={`Putar baris ${index + 1}: ${line.speakerIndonesian} mengucapkan ${line.indonesian}`}
                className={`group px-5 py-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                  isPlaying
                    ? "bg-emerald-50/80"
                    : isSelected
                    ? "bg-slate-50"
                    : "hover:bg-slate-50/70"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Left action & metadata column */}
                  <div className="flex items-center gap-3 pt-1 shrink-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                        isPlaying
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : isLoading
                          ? "bg-slate-100 text-slate-600 border-slate-300"
                          : "bg-white text-slate-700 border-slate-200 group-hover:border-emerald-600 group-hover:text-emerald-700"
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </span>

                    <div className="text-left">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                        <span className="tabular-nums text-slate-400">
                          0{index + 1}
                        </span>
                        <span>{line.speakerIndonesian}</span>
                        {isPracticed && (
                          <span
                            className="inline-flex items-center gap-0.5 text-emerald-700 font-medium"
                            title="Sudah dilatih"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isLoading
                          ? "Memuat audio..."
                          : isPlaying
                          ? "Sedang diputar"
                          : isMutedRole
                          ? "Giliran Anda berbicara"
                          : "Klik untuk mendengar"}
                      </p>
                    </div>
                  </div>

                  {/* Right Arabic RTL text column */}
                  <div dir="rtl" className="flex-1 text-right min-w-0">
                    <div className="flex items-baseline justify-start gap-2.5 flex-wrap">
                      <span
                        className={`font-arabic text-lg font-bold shrink-0 ${
                          isFirstSpeaker ? "text-emerald-800" : "text-slate-600"
                        }`}
                      >
                        {line.speakerArabic} :
                      </span>
                      <p
                        className={`font-arabic ${
                          compact ? "text-2xl" : "text-2xl sm:text-3xl"
                        } leading-relaxed text-slate-900 ${
                          isMutedRole && sequenceMode !== "idle"
                            ? "opacity-45"
                            : "opacity-100"
                        }`}
                      >
                        {renderArabicText(line)}
                      </p>
                    </div>

                    {(showTranslit || showIndonesian) && (
                      <div
                        dir="ltr"
                        className="mt-2 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm"
                      >
                        {showTranslit && (
                          <span className="text-slate-600 italic">
                            {line.transliteration}
                          </span>
                        )}
                        {showTranslit && showIndonesian && (
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                        )}
                        {showIndonesian && (
                          <span className="text-slate-700 font-medium">
                            {line.indonesian}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section id="dialogues" className="py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-medium text-emerald-700">
              Pelajaran 1 · Salam &amp; Perkenalan
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
              Lihat, Dengar, dan Ulangi
            </h1>
          </div>
          <p
            dir="rtl"
            className="font-arabic text-2xl sm:text-3xl text-slate-800 font-bold"
          >
            أُنْظُرْ وَاسْتَمِعْ وَأَعِدْ
          </p>
        </div>

        {/* Workspace Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          {/* Dialogue Switcher */}
          <div
            role="tablist"
            aria-label="Pemilih percakapan"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "A"}
              onClick={() => handleModeChange("A")}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "A"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Percakapan 1 (أ) · Laki-laki
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "B"}
              onClick={() => handleModeChange("B")}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "B"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Percakapan 1 (ب) · Perempuan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "compare"}
              onClick={() => handleModeChange("compare")}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "compare"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Bandingkan (أ &amp; ب)
            </button>
          </div>

          {/* Script & Audio Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTashkeel((v) => !v)}
              aria-pressed={showTashkeel}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTashkeel
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              Harakat: {showTashkeel ? "Aktif" : "Nonaktif"}
            </button>
            <button
              type="button"
              onClick={() => setShowTranslit((v) => !v)}
              aria-pressed={showTranslit}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTranslit
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              Transliterasi: {showTranslit ? "Aktif" : "Nonaktif"}
            </button>
            <button
              type="button"
              onClick={() => setShowIndonesian((v) => !v)}
              aria-pressed={showIndonesian}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showIndonesian
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              Terjemahan: {showIndonesian ? "Aktif" : "Nonaktif"}
            </button>
            <button
              type="button"
              onClick={() => setSlowSpeed((v) => !v)}
              aria-pressed={slowSpeed}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                slowSpeed
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              Tempo: {slowSpeed ? "0.75x Pelan" : "1.0x Normal"}
            </button>
          </div>
        </div>

        {/* Inline Error Alert if audio failed */}
        {audioError && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-4 text-sm text-amber-900"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Pemberitahuan audio: {audioError}</span>
            </div>
            <button
              type="button"
              onClick={() => setAudioError(null)}
              className="text-xs font-medium underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Compare Mode vs Two-Zone Interactive Sandbox */}
        {viewMode === "compare" ? (
          <div className="space-y-6">
            <div className="bg-slate-100/80 border border-slate-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-700">
                Bandingkan perubahan percakapan yang sama antara bentuk{" "}
                <strong className="text-blue-700 font-semibold">
                  Mudzakkar (أ — Khalid &amp; Khalil)
                </strong>{" "}
                dan{" "}
                <strong className="text-rose-800 font-semibold">
                  Muannats (ب — Khawlah &amp; Khadijah)
                </strong>
                . Kata yang digarisbawahi menandai perubahan harakat Fathah (ـَ) dan Kasrah (ـِ).
              </p>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                Klik baris mana saja untuk membandingkan pelafalan
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {renderDialogueCard(DIALOGUE_LESSONS.A, true)}
              {renderDialogueCard(DIALOGUE_LESSONS.B, true)}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Zone */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Guided Playback & Roleplay Controls */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {sequenceMode === "idle" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => startGuidedSequence("repeat-wait")}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-4 h-4" />
                        Panduan Dengar &amp; Ulangi
                      </button>
                      <button
                        type="button"
                        onClick={() => startGuidedSequence("continuous")}
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Putar Penuh
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={stopSequence}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" />
                      Hentikan Audio
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={() => stepLine(-1)}
                      aria-label="Baris sebelumnya"
                      className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepLine(1)}
                      aria-label="Baris berikutnya"
                      className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Roleplay selector */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="roleplay-select"
                    className="text-xs font-medium text-slate-500 whitespace-nowrap"
                  >
                    Peran:
                  </label>
                  <select
                    id="roleplay-select"
                    value={roleplayMode}
                    onChange={(e) => setRoleplayMode(e.target.value as RoleplayMode)}
                    className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <option value="both">Dengarkan kedua pembicara</option>
                    <option value="mute-first">
                      Anda sebagai {activeLesson.speakers.first.indonesian}
                    </option>
                    <option value="mute-second">
                      Anda sebagai {activeLesson.speakers.second.indonesian}
                    </option>
                  </select>
                </div>
              </div>

              {/* Active Repeat Countdown Banner */}
              {sequenceMode === "repeat-wait" && repeatCountdown > 0 && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <Mic className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="text-sm font-medium text-emerald-900">
                      Giliran Anda — Ulangi dengan lantang:{" "}
                      <span dir="rtl" className="font-arabic text-base font-bold mx-1">
                        {activeLine.arabicWithTashkeel}
                      </span>
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-800 tabular-nums shrink-0">
                    Lanjut dalam {repeatCountdown}d
                  </span>
                </div>
              )}

              {renderDialogueCard(activeLesson)}
            </div>

            {/* Right Zone (Control & Concept Deck) */}
            <aside className="lg:col-span-5 flex flex-col gap-5">
              {/* Scene Illustration Card */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
                  {!imgFailed[activeLesson.id] ? (
                    <img
                      src={activeLesson.imagePath}
                      alt={activeLesson.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgFailed((prev) => ({ ...prev, [activeLesson.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-emerald-50">
                      <BookOpen className="w-8 h-8 text-emerald-700 mb-2" />
                      <p className="font-arabic text-2xl font-bold text-slate-900">
                        {activeLesson.titleArabic}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        {activeLesson.speakers.first.indonesian} &amp;{" "}
                        {activeLesson.speakers.second.indonesian}
                      </p>
                    </div>
                  )}
                </div>
                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Adegan: {activeLesson.speakers.first.indonesian} &amp;{" "}
                    {activeLesson.speakers.second.indonesian}
                  </span>
                  <span className="tabular-nums font-medium text-slate-800">
                    Dilatih {practicedIds.size} / 14 baris
                  </span>
                </div>
              </div>

              {/* Active Line Word-by-Word Concept Breakdown */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-500">
                      Rincian Baris Terpilih
                    </span>
                    <button
                      type="button"
                      onClick={() => playSingleLine(activeLine)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Dengar baris
                    </button>
                  </div>

                  <div dir="rtl" className="mt-4 text-right">
                    <p className="font-arabic text-3xl text-slate-900 leading-relaxed">
                      {showTashkeel
                        ? activeLine.arabicWithTashkeel
                        : activeLine.arabicNoTashkeel}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 italic mt-1">
                    {activeLine.transliteration}
                  </p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">
                    {activeLine.indonesian}
                  </p>

                  {/* Word tokens */}
                  <div
                    dir="rtl"
                    className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                  >
                    {activeLine.wordBreakdown.map((word, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 text-center"
                      >
                        <p className="font-arabic text-xl font-bold text-slate-900">
                          {showTashkeel
                            ? word.arabic
                            : word.arabic.replace(/[\u064B-\u065F\u0670]/g, "")}
                        </p>
                        <p dir="ltr" className="text-xs text-slate-500 mt-0.5 truncate">
                          {word.translit}
                        </p>
                        <p dir="ltr" className="text-xs font-medium text-slate-800 truncate">
                          {word.meaning}
                        </p>
                      </div>
                    ))}
                  </div>

                  {activeLine.grammarNote && (
                    <p className="mt-4 text-xs leading-relaxed text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <span className="font-semibold text-slate-800">
                        Catatan tata bahasa:{" "}
                      </span>
                      {activeLine.grammarNote}
                    </p>
                  )}
                </div>

                {/* Repeat Aloud Self-Check Recorder */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        Ulangi &amp; Bandingkan (أَعِدْ)
                      </p>
                      <p className="text-xs text-slate-500">
                        Rekam suara Anda saat mengulang kalimat ini, lalu dengarkan hasilnya.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isRecording
                          ? "bg-rose-700 text-white hover:bg-rose-800"
                          : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      {isRecording ? "Hentikan Rekaman" : "Rekam Suara"}
                    </button>
                  </div>

                  {recorderError && (
                    <p className="text-xs text-rose-700 mt-2">{recorderError}</p>
                  )}

                  {recordedUrl && !isRecording && (
                    <div className="mt-3 flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <audio
                        src={recordedUrl}
                        controls
                        className="h-8 flex-1 min-w-0"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(recordedUrl);
                          setRecordedUrl(null);
                        }}
                        aria-label="Hapus rekaman"
                        className="p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
