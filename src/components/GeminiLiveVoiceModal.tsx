import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, PhoneCall, PhoneOff, Volume2, Sparkles, 
  X, Check, AlertCircle, Radio, Loader2, ArrowRight, Copy
} from 'lucide-react';

interface GeminiLiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptionResult?: (text: string) => void;
  contextCompanyName?: string;
}

export default function GeminiLiveVoiceModal({
  isOpen,
  onClose,
  onTranscriptionResult,
  contextCompanyName
}: GeminiLiveVoiceModalProps) {
  // Modes: 'live' for real-time conversation via gemini-3.8-live, 'transcribe' for mic recording via gemini-3.5-transcribe
  const [mode, setMode] = useState<'live' | 'transcribe'>('live');

  // Live API State (gemini-3.8-live)
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isLiveMuted, setIsLiveMuted] = useState(false);
  const [liveStatusText, setLiveStatusText] = useState('Ready to connect to Gemini 3.8 Live API');
  const [liveVolume, setLiveVolume] = useState(0);

  // Transcribe State (gemini-3.5-transcribe)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [recordDuration, setRecordDuration] = useState(0);

  // Audio Context and WebSocket Refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);

  // Convert Float32Array to 16-bit PCM little-endian Base64
  const pcmToBase64 = (float32Array: Float32Array): string => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    let binary = '';
    const bytes = new Uint8Array(int16Array.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Playback 24kHz raw PCM from Gemini Live
  const playAudioChunk = (base64Audio: string) => {
    if (!outputAudioCtxRef.current) return;
    const ctx = outputAudioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    try {
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
      }

      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.getChannelData(0).set(float32);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const currentTime = ctx.currentTime;
      const startTime = Math.max(currentTime, nextStartTimeRef.current);
      source.start(startTime);
      nextStartTimeRef.current = startTime + buffer.duration;
    } catch (e) {
      console.error('Audio chunk playback error:', e);
    }
  };

  // Start Live API Voice Conversation (gemini-3.8-live)
  const startLiveConversation = async () => {
    try {
      setLiveStatusText('Accessing microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Audio contexts: 16kHz for mic, 24kHz for playback
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live`;
      setLiveStatusText('Connecting to gemini-3.8-live WebSocket...');
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsLiveConnected(true);
        setLiveStatusText('Connected! Live voice conversation active.');
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.audio) {
            playAudioChunk(msg.audio);
          }
          if (msg.interrupted) {
            nextStartTimeRef.current = outputAudioCtxRef.current?.currentTime || 0;
          }
          if (msg.error) {
            setLiveStatusText(`Live API error: ${msg.error}`);
          }
        } catch (e) {
          console.error('WS parse error:', e);
        }
      };

      ws.onerror = (err) => {
        console.error('WebSocket Live error:', err);
        setLiveStatusText('WebSocket connection error.');
      };

      ws.onclose = () => {
        setIsLiveConnected(false);
        setLiveStatusText('Live voice session ended.');
      };

      // Connect mic stream
      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (ws.readyState === WebSocket.OPEN && !isLiveMuted) {
          const channelData = e.inputBuffer.getChannelData(0);
          
          // Calculate volume for UI visualizer
          let sum = 0;
          for (let i = 0; i < channelData.length; i += 16) {
            sum += channelData[i] * channelData[i];
          }
          const rms = Math.sqrt(sum / (channelData.length / 16));
          setLiveVolume(Math.min(100, Math.round(rms * 400)));

          const base64 = pcmToBase64(channelData);
          ws.send(JSON.stringify({ audio: base64 }));
        }
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);

    } catch (err: any) {
      console.error('Failed to start Live Voice session:', err);
      setLiveStatusText(`Microphone error: ${err.message || 'Permission denied'}`);
    }
  };

  const stopLiveConversation = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    setIsLiveConnected(false);
    setLiveStatusText('Live voice session ended.');
    setLiveVolume(0);
  };

  // Start Mic Recording for Audio Transcription (gemini-3.5-transcribe)
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setRecordDuration(0);
      setTranscribedText('');

      recordTimerRef.current = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('Error starting audio recording:', err);
      alert(`Could not access microphone: ${err.message}`);
    }
  };

  const stopRecordingAndTranscribe = async () => {
    if (!mediaRecorderRef.current || !isRecording) return;
    
    clearInterval(recordTimerRef.current);
    setIsRecording(false);
    setIsTranscribing(true);

    mediaRecorderRef.current.onstop = async () => {
      try {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Convert Blob to Base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          
          try {
            const res = await fetch('/api/ai/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64Data,
                mimeType: 'audio/webm'
              })
            });

            if (!res.ok) {
              throw new Error(`Transcription API failed with status: ${res.status}`);
            }

            const data = await res.json();
            const text = data.text || '';
            setTranscribedText(text);
          } catch (err: any) {
            console.error('Transcription call error:', err);
            setTranscribedText('Failed to transcribe audio. Please check network connection.');
          } finally {
            setIsTranscribing(false);
          }
        };
      } catch (e) {
        console.error('Audio processing error:', e);
        setIsTranscribing(false);
      }
    };

    mediaRecorderRef.current.stop();
    mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
  };

  // Cleanup on unmount or close
  useEffect(() => {
    return () => {
      stopLiveConversation();
      clearInterval(recordTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-zinc-900 border-3 border-black dark:border-zinc-700 w-full max-w-lg rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.05)] overflow-hidden flex flex-col">
        
        {/* Modal Header */}
        <div className="bg-[#0F3D91] dark:bg-indigo-950 p-4 border-b-2 border-black dark:border-zinc-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/30 border border-blue-300 flex items-center justify-center">
              <Radio className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight">Gemini Voice Intelligence</h3>
              <p className="text-[10px] font-mono text-cyan-200">
                {contextCompanyName ? `Context: ${contextCompanyName}` : 'Live API & Audio Transcription'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopLiveConversation();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all cursor-pointer text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 bg-gray-100 dark:bg-zinc-950 p-1.5 border-b-2 border-black/10 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => {
              if (isRecording) stopRecordingAndTranscribe();
              setMode('live');
            }}
            className={`py-2 px-3 rounded-xl font-mono text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              mode === 'live'
                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white border-2 border-black dark:border-zinc-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'text-gray-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>gemini-3.8-live (Live API)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isLiveConnected) stopLiveConversation();
              setMode('transcribe');
            }}
            className={`py-2 px-3 rounded-xl font-mono text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              mode === 'transcribe'
                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white border-2 border-black dark:border-zinc-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'text-gray-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-blue-500" />
            <span>gemini-3.5-transcribe</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* TAB 1: Real-time Live API Voice Conversation (gemini-3.8-live) */}
          {mode === 'live' && (
            <div className="space-y-5 text-center">
              
              {/* Animated Waveform Visualizer */}
              <div className="h-32 bg-gray-950 dark:bg-zinc-950 rounded-2xl border-2 border-black dark:border-zinc-800 flex items-center justify-center gap-1.5 px-6">
                {[12, 28, 48, 64, 80, 56, 32, 70, 85, 45, 20].map((h, i) => {
                  const activeHeight = isLiveConnected 
                    ? Math.max(12, Math.min(100, (h * (liveVolume + 15)) / 60))
                    : 12;
                  return (
                    <div
                      key={i}
                      className="w-2 rounded-full transition-all duration-75"
                      style={{
                        height: `${activeHeight}px`,
                        backgroundColor: isLiveConnected ? '#06b6d4' : '#334155'
                      }}
                    />
                  );
                })}
              </div>

              {/* Status Message */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500 dark:text-zinc-400">
                  Live Voice Channel Status
                </span>
                <p className="font-mono text-xs font-bold text-black dark:text-zinc-200">
                  {liveStatusText}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4 pt-2">
                {!isLiveConnected ? (
                  <button
                    type="button"
                    onClick={startLiveConversation}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl border-2 border-black font-mono font-black text-xs transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 cursor-pointer active:translate-y-[1px]"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Start Live Voice Call</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsLiveMuted(!isLiveMuted)}
                      className={`p-3 rounded-2xl border-2 border-black font-mono text-xs font-bold transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer ${
                        isLiveMuted 
                          ? 'bg-amber-500 text-white' 
                          : 'bg-gray-100 dark:bg-zinc-800 text-black dark:text-white'
                      }`}
                      title={isLiveMuted ? 'Unmute microphone' : 'Mute microphone'}
                    >
                      {isLiveMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={stopLiveConversation}
                      className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-2xl border-2 border-black font-mono font-black text-xs transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 cursor-pointer active:translate-y-[1px]"
                    >
                      <PhoneOff className="w-4 h-4" />
                      <span>End Live Call</span>
                    </button>
                  </>
                )}
              </div>

              <p className="text-[11px] text-gray-500 dark:text-zinc-400 max-w-sm mx-auto">
                Streams 16kHz microphone audio directly to Gemini 3.8 Live API and receives low-latency natural speech responses at 24kHz.
              </p>
            </div>
          )}

          {/* TAB 2: Audio Transcription (gemini-3.5-transcribe) */}
          {mode === 'transcribe' && (
            <div className="space-y-4">
              <div className="text-center space-y-3">
                
                {/* Big Record Button */}
                <div className="flex justify-center">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={isTranscribing}
                      className="w-20 h-20 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white border-3 border-black dark:border-zinc-700 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95"
                    >
                      <Mic className="w-8 h-8" />
                      <span className="text-[9px] font-mono font-bold mt-1">Record</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecordingAndTranscribe}
                      className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 text-white border-3 border-black dark:border-zinc-700 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 animate-pulse"
                    >
                      <MicOff className="w-8 h-8" />
                      <span className="text-[9px] font-mono font-bold mt-1">Stop ({recordDuration}s)</span>
                    </button>
                  )}
                </div>

                <p className="text-xs font-mono font-bold text-gray-600 dark:text-zinc-300">
                  {isRecording 
                    ? `Recording voice note... (${recordDuration}s). Click again to transcribe.` 
                    : isTranscribing 
                    ? 'Transcribing audio via gemini-3.5-transcribe...' 
                    : 'Click microphone to record a meeting note or message.'}
                </p>
              </div>

              {/* Transcribed Output Box */}
              {isTranscribing && (
                <div className="flex items-center justify-center gap-2 p-6 bg-gray-50 dark:bg-zinc-950 rounded-xl border border-black/10 dark:border-zinc-800">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    Processing speech through gemini-3.5-transcribe...
                  </span>
                </div>
              )}

              {transcribedText && !isTranscribing && (
                <div className="space-y-3 bg-gray-50 dark:bg-zinc-950 p-4 rounded-xl border-2 border-black dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase font-black text-emerald-600 dark:text-emerald-400">
                      Transcribed Output (gemini-3.5-transcribe)
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(transcribedText)}
                      className="text-[11px] font-mono font-bold text-gray-600 dark:text-zinc-400 hover:text-black dark:hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>

                  <p className="font-sans text-xs text-black dark:text-white leading-relaxed">
                    "{transcribedText}"
                  </p>

                  {onTranscriptionResult && (
                    <button
                      type="button"
                      onClick={() => {
                        onTranscriptionResult(transcribedText);
                        onClose();
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-xl border-2 border-black font-mono text-xs font-black transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Insert Transcription into Active View</span>
                    </button>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
