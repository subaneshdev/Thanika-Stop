"use client";

import { Mic, Square, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const MAX_SECONDS = 60;

export function VoiceRecorder({
  value,
  onChange,
}: {
  value: Blob | null;
  onChange: (b: Blob | null) => void;
}) {
  const t = useTranslations("form");
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && "MediaRecorder" in window && !!navigator.mediaDevices,
    );
  }, []);

  useEffect(() => {
    if (!value) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(value);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [value]);

  useEffect(() => () => stop(), []);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        onChange(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
      };
      rec.start();
      recRef.current = rec;
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      setSupported(false);
    }
  }

  function stop() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop();
    recRef.current = null;
    setRecording(false);
  }

  return (
    <div className="space-y-2">
      <p className="text-base font-semibold">
        {t("voice")}{" "}
        <span className="text-sm font-normal text-muted-foreground">({t("voiceHint")})</span>
      </p>
      {!supported ? (
        <p className="text-sm text-muted-foreground">{t("voiceUnsupported")}</p>
      ) : value && url ? (
        <div className="flex flex-wrap items-center gap-3">
          <audio controls src={url} className="h-12 max-w-full" />
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            <Trash2 aria-hidden />
            {t("removeVoice")}
          </Button>
        </div>
      ) : recording ? (
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" onClick={stop}>
            <Square aria-hidden />
            {t("stop")}
          </Button>
          <span aria-live="polite" className="font-mono text-tvk-red-deep">
            ● {t("recording", { seconds })}
          </span>
        </div>
      ) : (
        <Button type="button" variant="secondary" onClick={start}>
          <Mic aria-hidden />
          {t("record")}
        </Button>
      )}
    </div>
  );
}
