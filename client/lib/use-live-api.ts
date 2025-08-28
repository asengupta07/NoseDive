/**
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MultimodalLiveAPIClientConnection,
  MultimodalLiveClient,
} from "./multimodal-live-client";
import { LiveConfig } from "./multimodal-live-types";
import { AudioStreamer } from "./audio-streamer";
import { audioContext } from "./utils";
import VolMeterWorket from "./worklets/vol-meter";

export type UseLiveAPIResults = {
  client: MultimodalLiveClient;
  setConfig: (config: LiveConfig) => void;
  config: LiveConfig;
  connected: boolean;
  setConnected: (connected: boolean) => void;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  volume: number;
  audioStreamerReady: boolean;
  initializeAudioStreamer: () => Promise<void>;
};

export function useLiveAPI({
  url,
  apiKey,
}: MultimodalLiveAPIClientConnection): UseLiveAPIResults {
  const client = useMemo(
    () => new MultimodalLiveClient({ url, apiKey }),
    [url, apiKey],
  );
  const audioStreamerRef = useRef<AudioStreamer | null>(null);

  const [connected, setConnected] = useState(false);
  const [config, setConfig] = useState<LiveConfig>({
    model: "models/gemini-2.0-flash-exp",
  });
  const [volume, setVolume] = useState(0);
  const [audioStreamerReady, setAudioStreamerReady] = useState(false);

  // Initialize AudioStreamer only when needed (after user interaction)
  const initializeAudioStreamer = useCallback(async () => {
    if (audioStreamerRef.current) {
      console.log('AudioStreamer already initialized');
      setAudioStreamerReady(true);
      return;
    }

    console.log('Initializing AudioStreamer after user interaction...');
    try {
      const audioCtx = await audioContext({ id: "audio-out" });
      console.log('AudioContext created, state:', audioCtx.state);

      audioStreamerRef.current = new AudioStreamer(audioCtx);
      console.log('AudioStreamer created:', !!audioStreamerRef.current);

      // Resume audio context if suspended (should work after user interaction)
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
        console.log('Audio context resumed for output');
      }

      await audioStreamerRef.current
        .addWorklet<any>("vumeter-out", VolMeterWorket, (ev: any) => {
          setVolume(ev.data.volume);
        });

      console.log('Audio worklet loaded successfully');
      setAudioStreamerReady(true);
    } catch (error) {
      console.error('Failed to initialize AudioStreamer:', error);
      setAudioStreamerReady(false);
    }
  }, []);

  useEffect(() => {
    const onClose = () => {
      setConnected(false);
    };

    const stopAudioStreamer = () => audioStreamerRef.current?.stop();

    const onAudio = (data: ArrayBuffer) => {
      console.log('Received audio data:', data.byteLength, 'bytes');
      if (audioStreamerReady && audioStreamerRef.current) {
        console.log('AudioStreamer ready, adding PCM data');
        audioStreamerRef.current.addPCM16(new Uint8Array(data));
      } else {
        console.warn('AudioStreamer not ready or null - audio data dropped');
      }
    };

    client
      .on("close", onClose)
      .on("interrupted", stopAudioStreamer)
      .on("audio", onAudio);

    return () => {
      client
        .off("close", onClose)
        .off("interrupted", stopAudioStreamer)
        .off("audio", onAudio);
    };
  }, [client, audioStreamerReady]);

  const connect = useCallback(async () => {
    console.log("Connecting with config:", config);
    if (!config) {
      throw new Error("config has not been set");
    }

    try {
      // Disconnect any existing connection
      client.disconnect();

      await client.connect(config);
      setConnected(true);
      console.log("Successfully connected to Gemini Live API");
    } catch (error) {
      console.error("Failed to connect:", error);
      setConnected(false);
      throw error;
    }
  }, [client, config]);

  const disconnect = useCallback(async () => {
    try {
      client.disconnect();
      setConnected(false);
      console.log("Successfully disconnected from Gemini Live API");
    } catch (error) {
      console.error("Error during disconnect:", error);
      setConnected(false);
    }
  }, [setConnected, client]);

  return {
    client,
    config,
    setConfig,
    connected,
    setConnected,
    connect,
    disconnect,
    volume,
    audioStreamerReady,
    initializeAudioStreamer,
  };
}
