"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleGenAI, LiveServerMessage, Modality, type Session } from "@google/genai";
import { base64ToUint8Array, createPcmBlob, decodeAudioData, float32ToInt16PcmBytes, uint8ArrayToBase64 } from "@/lib/utils";
import { ChatService } from "@/lib/chat-service";

export interface UseGoogleLiveVoiceOptions {
  muted?: boolean;
  voiceName?: string;
}

export interface UseGoogleLiveVoiceResult {
  start: () => Promise<void>;
  stop: () => void;
  reset: () => void;
  isRecording: boolean;
  isConnected: boolean;
  isAISpeaking: boolean;
  inputLevel: number; // 0..1
  outputLevel: number; // 0..1
  activityLevel: number; // 0..1 derived
  error: string;
}

export function useGoogleLiveVoice(options?: UseGoogleLiveVoiceOptions): UseGoogleLiveVoiceResult {
  const { muted = false, voiceName } = options || {};

  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [error, setError] = useState("");
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);

  const clientRef = useRef<GoogleGenAI | null>(null);
  const sessionRef = useRef<Session | null>(null);

  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const inputGainRef = useRef<GainNode | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const silentGainRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const frameCountRef = useRef(0);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  function workletRefCleanup(node: AudioWorkletNode) {
    node.addEventListener("processorerror", () => {
      try { node.disconnect(); } catch {}
      if (workletNodeRef.current === node) {
        workletNodeRef.current = null;
      }
    });
  }

  const ensureAudioContexts = useCallback(() => {
    if (!inputCtxRef.current) {
      inputCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      inputGainRef.current = inputCtxRef.current.createGain();
    }
    if (!outputCtxRef.current) {
      outputCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputGainRef.current = outputCtxRef.current.createGain();
      outputGainRef.current.connect(outputCtxRef.current.destination);
    }
  }, []);

  const connectIfNeeded = useCallback(async () => {
    if (sessionRef.current) return;

    const apiKey = ChatService.getGoogleApiKey();
    if (!apiKey) {
      setError("Google API key is not set. Define NEXT_PUBLIC_GEMINI_API_KEY.");
      return;
    }

    ensureAudioContexts();

    clientRef.current = new GoogleGenAI({ apiKey });
    try {
      const liveConfig: any = {
        responseModalities: [Modality.AUDIO],
        systemInstruction: "You are a helpful assistant and answer in a friendly tone.",
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || "Kore" } },
        },
      };
      const sess = await clientRef.current.live.connect({
        model: "gemini-2.5-flash-preview-native-audio-dialog",
        callbacks: {
          onopen: () => {
            console.debug("[Live] session opened");
            setIsConnected(true);
            setError("");
          },
          onmessage: async (message: LiveServerMessage) => {
            try {
              console.debug("[Live] message", message);
              const inline = message.serverContent?.modelTurn?.parts?.[0]?.inlineData;
              const interrupted = message.serverContent?.interrupted;

              if (interrupted) {
                for (const s of Array.from(sourcesRef.current.values())) {
                  try { s.stop(); } catch {}
                  sourcesRef.current.delete(s);
                }
                nextStartTimeRef.current = 0;
                setIsAISpeaking(false);
                setOutputLevel(0);
              }

              if (inline && inline.data) {
                console.debug("[Live] inline audio", inline.mimeType, inline.data?.length);
                ensureAudioContexts();
                const outCtx = outputCtxRef.current!;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);

                const bytes = base64ToUint8Array(inline.data);
                const audioBuffer = await decodeAudioData(bytes, outCtx, 24000, 1);

                // Compute approximate level from buffer (sample a subset)
                const data = audioBuffer.getChannelData(0);
                const step = Math.max(1, Math.floor(data.length / 2048));
                let sum = 0;
                let count = 0;
                for (let i = 0; i < data.length; i += step) {
                  const v = data[i];
                  sum += v * v;
                  count++;
                }
                const rms = Math.sqrt(sum / Math.max(1, count));
                setOutputLevel(prev => Math.max(prev * 0.8, rms));

                const src = outCtx.createBufferSource();
                src.buffer = audioBuffer;
                src.connect(outputGainRef.current!);
                src.addEventListener("ended", () => {
                  sourcesRef.current.delete(src);
                  if (sourcesRef.current.size === 0) {
                    setIsAISpeaking(false);
                  }
                });
                src.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(src);
                setIsAISpeaking(true);
              }
            } catch (e: any) {
              setError(e?.message || "Audio handling error");
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error("[Live] error", e);
            setError(e.message || "Live session error");
          },
          onclose: (e: CloseEvent) => {
            console.debug("[Live] closed", e.reason);
            setIsConnected(false);
          },
        },
        config: liveConfig,
      });

      sessionRef.current = sess;
    } catch (e: any) {
      setError(e?.message || "Failed to open live session");
    }
  }, [ensureAudioContexts, voiceName]);

  // Update output gain when muted changes
  useEffect(() => {
    ensureAudioContexts();
    if (outputGainRef.current) {
      outputGainRef.current.gain.value = muted ? 0 : 1;
    }
  }, [muted, ensureAudioContexts]);

  const start = useCallback(async () => {
    if (isRecording) return;
    await connectIfNeeded();
    if (!sessionRef.current) return;

    ensureAudioContexts();
    await inputCtxRef.current!.resume();
    console.log('[Voice] input context resumed, sr=', inputCtxRef.current!.sampleRate);
    try { await outputCtxRef.current!.resume(); } catch {}

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      console.log('[Voice] mic stream acquired:', stream.getAudioTracks()[0]?.label || 'mic');
      mediaStreamRef.current = stream;
      const inputCtx = inputCtxRef.current!;

      const src = inputCtx.createMediaStreamSource(stream);
      sourceNodeRef.current = src;
      // Route mic to worklet only (no direct monitor to speakers)
      src.connect(inputGainRef.current!);

      // Ensure worklet is loaded
      try {
        await inputCtx.audioWorklet.addModule('/mic-processor.js');
        console.log('[Voice] audio worklet loaded');
      } catch (e) {
        console.error('[Voice] Failed to load audio worklet', e);
        setError('Failed to load audio worklet');
        throw e;
      }

      const worklet = new AudioWorkletNode(inputCtx, 'mic-processor', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
      workletRefCleanup(worklet);
      worklet.port.onmessage = (event: MessageEvent<Float32Array>) => {
        if (!sessionRef.current || !isRecording) return;
        const pcm = event.data;
        if (!(pcm && pcm.length)) return;
        const sr = inputCtx.sampleRate || 16000;
        // Compute mic level (RMS over this frame)
        let sum = 0;
        for (let i = 0; i < pcm.length; i++) {
          const v = pcm[i];
          sum += v * v;
        }
        const rms = Math.sqrt(sum / pcm.length);
        setInputLevel(prev => Math.max(prev * 0.6, rms));

        // Convert PCM float -> 16-bit PCM base64, per API example
        const int16 = float32ToInt16PcmBytes(pcm);
        const b64 = uint8ArrayToBase64(int16);
        try {
          (sessionRef.current as any).sendRealtimeInput({
            audio: { data: b64, mimeType: `audio/pcm;rate=${sr}` }
          });
        } catch (e) {
          console.warn('[Voice] sendRealtimeInput error', e);
        }
        frameCountRef.current++;
        if (frameCountRef.current % 60 === 0) {
          console.log('[Voice] sent frames, len=', pcm.length, 'sr=', sr);
        }
      };
      // No direct output to speakers to avoid echo; still connect into graph so process() runs
      sourceNodeRef.current.connect(worklet);
      if (!silentGainRef.current) {
        silentGainRef.current = inputCtx.createGain();
        silentGainRef.current.gain.value = 0;
        silentGainRef.current.connect(inputCtx.destination);
      }
      worklet.connect(silentGainRef.current);
      workletNodeRef.current = worklet;

      setIsRecording(true);
    } catch (e: any) {
      setError(e?.message || "Failed to access microphone");
      setIsRecording(false);
    }
  }, [connectIfNeeded, ensureAudioContexts, isRecording]);

  const stop = useCallback(() => {
    if (!isRecording) return;

    setIsRecording(false);
    try {
      workletNodeRef.current?.disconnect();
      sourceNodeRef.current?.disconnect();
    } catch {}
    workletNodeRef.current = null;
    sourceNodeRef.current = null;

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) track.stop();
      mediaStreamRef.current = null;
    }
  }, [isRecording]);

  const reset = useCallback(() => {
    stop();
    try {
      sessionRef.current?.close();
    } catch {}
    sessionRef.current = null;
    setIsConnected(false);
    setError("");

    // Stop any playing TTS
    for (const s of Array.from(sourcesRef.current.values())) {
      try { s.stop(); } catch {}
      sourcesRef.current.delete(s);
    }
    nextStartTimeRef.current = 0;
    setIsAISpeaking(false);
  }, [stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      reset();
      try { inputCtxRef.current?.close(); } catch {}
      try { outputCtxRef.current?.close(); } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activityLevel = useMemo(() => {
    // Prioritize AI speaking; otherwise show mic input
    const ai = Math.max(0, Math.min(1, outputLevel * 1.5));
    const mic = Math.max(0, Math.min(1, inputLevel * 1.2));
    if (isAISpeaking) return Math.max(0.6, Math.min(1, ai));
    if (isRecording) return Math.max(0.15, Math.min(0.6, mic));
    return 0;
  }, [isAISpeaking, isRecording, inputLevel, outputLevel]);

  return {
    start,
    stop,
    reset,
    isRecording,
    isConnected,
    isAISpeaking,
    inputLevel,
    outputLevel,
    activityLevel,
    error,
  };
}


