export type VoiceName = "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";

export interface AudioClipSegment {
  src: string;
  startSec?: number;
  endSec?: number;
}

interface PlaybackOptions {
  text: string;
  voiceName: VoiceName;
  slow?: boolean;
  clip?: AudioClipSegment;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

class ArabicAudioEngine {
  private currentAudio: HTMLAudioElement | null = null;
  private clientCache = new Map<string, string>();
  private activeToken = 0;
  private segmentTimer: number | null = null;

  stop(): void {
    this.activeToken += 1;
    if (this.segmentTimer !== null) {
      window.clearInterval(this.segmentTimer);
      this.segmentTimer = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  async play({
    text,
    voiceName,
    slow = false,
    clip,
    onStart,
    onEnd,
    onError,
  }: PlaybackOptions): Promise<void> {
    this.stop();
    const token = this.activeToken;

    if (clip?.src) {
      try {
        await this.playLocalClip(clip, slow, token, onStart);
        if (token === this.activeToken) {
          onEnd?.();
        }
        return;
      } catch (err) {
        if (token !== this.activeToken) return;
        console.warn("Local clip playback fallback to TTS:", err);
      }
    }

    const cacheKey = `${voiceName}::${slow ? "slow" : "normal"}::${text.trim()}`;
    onStart?.();

    try {
      let audioSrc = this.clientCache.get(cacheKey);

      if (!audioSrc) {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceName, slow }),
        });

        const payload = await res.json();

        if (!res.ok || !payload.audioBase64) {
          throw new Error(payload.error || "Gagal membuat audio bahasa Arab.");
        }

        audioSrc = `data:${payload.mimeType || "audio/wav"};base64,${payload.audioBase64}`;
        this.clientCache.set(cacheKey, audioSrc);
      }

      if (token !== this.activeToken) {
        return;
      }

      const audio = new Audio(audioSrc);
      audio.playbackRate = slow ? 0.85 : 1.0;
      this.currentAudio = audio;

      await new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          if (token === this.activeToken) {
            this.currentAudio = null;
          }
          resolve();
        };
        audio.onerror = () => {
          if (token === this.activeToken) {
            this.currentAudio = null;
          }
          reject(new Error("Pemutaran audio gagal."));
        };
        audio.play().catch(reject);
      });

      if (token === this.activeToken) {
        onEnd?.();
      }
    } catch (err: unknown) {
      if (token !== this.activeToken) {
        return;
      }
      const spokeWithBrowser = await this.tryBrowserSpeech(text, slow);
      if (spokeWithBrowser) {
        if (token === this.activeToken) {
          onEnd?.();
        }
        return;
      }
      const message = err instanceof Error ? err.message : "Pemutaran audio gagal.";
      onError?.(message);
      onEnd?.();
    }
  }

  private playLocalClip(
    clip: AudioClipSegment,
    slow: boolean,
    token: number,
    onStart?: () => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio(clip.src);
      audio.preload = "auto";
      audio.playbackRate = slow ? 0.78 : 1.0;
      this.currentAudio = audio;

      let started = false;
      const startPlayback = () => {
        if (started || token !== this.activeToken) return;
        started = true;

        if (typeof clip.startSec === "number" && clip.startSec > 0) {
          audio.currentTime = clip.startSec;
        }

        onStart?.();

        if (typeof clip.endSec === "number") {
          const endTime = clip.endSec;
          this.segmentTimer = window.setInterval(() => {
            if (token !== this.activeToken) {
              if (this.segmentTimer !== null) {
                window.clearInterval(this.segmentTimer);
                this.segmentTimer = null;
              }
              return;
            }
            if (audio.currentTime >= endTime || audio.ended) {
              if (this.segmentTimer !== null) {
                window.clearInterval(this.segmentTimer);
                this.segmentTimer = null;
              }
              audio.pause();
              this.currentAudio = null;
              resolve();
            }
          }, 35);
        }

        audio.play().catch((err) => {
          if (this.segmentTimer !== null) {
            window.clearInterval(this.segmentTimer);
            this.segmentTimer = null;
          }
          reject(err);
        });
      };

      audio.onended = () => {
        if (this.segmentTimer !== null) {
          window.clearInterval(this.segmentTimer);
          this.segmentTimer = null;
        }
        if (token === this.activeToken) {
          this.currentAudio = null;
        }
        resolve();
      };

      audio.onerror = () => {
        if (this.segmentTimer !== null) {
          window.clearInterval(this.segmentTimer);
          this.segmentTimer = null;
        }
        reject(new Error("Berkas audio lokal tidak dapat diputar."));
      };

      if (audio.readyState >= 2) {
        startPlayback();
      } else {
        audio.onloadedmetadata = startPlayback;
        audio.oncanplay = startPlayback;
      }
    });
  }

  private tryBrowserSpeech(text: string, slow: boolean): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        resolve(false);
        return;
      }
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (!arabicVoice) {
        resolve(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = arabicVoice;
      utterance.lang = arabicVoice.lang;
      utterance.rate = slow ? 0.72 : 0.92;
      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);
      window.speechSynthesis.speak(utterance);
    });
  }
}

export const audioEngine = new ArabicAudioEngine();
