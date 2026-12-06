/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { TopNav } from "./components/TopNav";
import { DialogueStudio } from "./components/DialogueStudio";
import { VocabularyMatrix } from "./components/VocabularyMatrix";
import { PracticeLab } from "./components/PracticeLab";

export default function App() {
  const [guidedTrigger, setGuidedTrigger] = useState(0);

  const handleStartGuided = () => {
    const el = document.getElementById("dialogues");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    setGuidedTrigger((n) => n + 1);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav onStartGuided={handleStartGuided} />

      <main className="flex-1">
        <DialogueStudio guidedTrigger={guidedTrigger} />
        <VocabularyMatrix />
        <PracticeLab />
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">Al-Hiwar Studio</span>
            <span aria-hidden="true">·</span>
            <span>Percakapan Bahasa Arab 1 (أ &amp; ب) &amp; Kosakata</span>
          </div>
          <p dir="rtl" className="font-arabic text-base text-slate-600">
            الْحِوَارُ الْأَوَّلُ : أُنْظُرْ وَاسْتَمِعْ وَأَعِدْ
          </p>
        </div>
      </footer>
    </div>
  );
}
