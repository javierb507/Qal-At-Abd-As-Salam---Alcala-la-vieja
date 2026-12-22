import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Headphones,
  MapPin,
  Pause,
  Play,
  Radio,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { AUDIO_TOUR_STOPS, TourStop } from '../data/audioTour';

type NarratorVoice = 'alvaro' | 'elvira';

interface AudioGuidePanelProps {
  open: boolean;
  activeStopIndex: number;
  leftPanelOpen: boolean;
  gpsProximityEnabled: boolean;
  nearestStopInfo: { stop: TourStop; distanceM: number } | null;
  onClose: () => void;
  onSelectStop: (index: number) => void;
  onToggleGpsProximity: (enabled: boolean) => void;
  onSimulateProximityStop: (index: number) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const AudioGuidePanel: React.FC<AudioGuidePanelProps> = ({
  open,
  activeStopIndex,
  leftPanelOpen,
  gpsProximityEnabled,
  nearestStopInfo,
  onClose,
  onSelectStop,
  onToggleGpsProximity,
  onSimulateProximityStop,
}) => {
  const [narrator, setNarrator] = useState<NarratorVoice>('alvaro');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [rate, setRate] = useState(1.0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  const stop = AUDIO_TOUR_STOPS[activeStopIndex] ?? AUDIO_TOUR_STOPS[0];
  const baseUrl = import.meta.env.BASE_URL || '/';
  const audioSrc = `${baseUrl}audio/${stop.audioSlug}_${narrator}.mp3`;

  const stopAudio = () => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Pause & reset when panel closes
  useEffect(() => {
    if (!open) {
      stopAudio();
    }
  }, [open]);

  // Sync playback rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  // Reload and auto-play when switching stop or narrator while active
  const prevSrcRef = useRef(audioSrc);
  useEffect(() => {
    const el = audioRef.current;
    if (!el || prevSrcRef.current === audioSrc) return;
    prevSrcRef.current = audioSrc;
    const shouldResume = open && (isPlaying || autoAdvanceRef.current);
    el.load();
    el.playbackRate = rate;
    setCurrentTime(0);
    if (shouldResume) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioSrc]);

  if (!open) return null;

  const handlePlayPause = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.playbackRate = rate;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = t;
    }
    setCurrentTime(t);
  };

  return (
    <section
      className="audioguide-panel"
      style={{ left: leftPanelOpen ? 312 : 14 }}
      aria-label="Audioguía científica neuronal y ruta guiada"
    >
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="auto"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(false);
          if (autoAdvanceRef.current && activeStopIndex < AUDIO_TOUR_STOPS.length - 1) {
            onSelectStop(activeStopIndex + 1);
          }
        }}
      />

      <div className="audioguide-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Headphones size={15} color="#fbbf24" />
          <strong>Audioguía Neuronal · Parada {stop.number}/{AUDIO_TOUR_STOPS.length}</strong>
        </div>
        <button className="btn" style={{ padding: '2px 5px' }} onClick={onClose} title="Cerrar audioguía">
          <X size={13} />
        </button>
      </div>

      {/* Selector de voz neuronal (calidad estudio) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontSize: 10, color: '#94a3b8' }}>Voz neuronal (es-ES):</span>
        <div className="btn-row" style={{ gap: 4 }}>
          <button
            className={`btn ${narrator === 'alvaro' ? 'active' : ''}`}
            style={{ padding: '3px 7px', fontSize: 10 }}
            onClick={() => setNarrator('alvaro')}
          >
            Álvaro (Documental)
          </button>
          <button
            className={`btn ${narrator === 'elvira' ? 'active' : ''}`}
            style={{ padding: '3px 7px', fontSize: 10 }}
            onClick={() => setNarrator('elvira')}
          >
            Elvira (Guía)
          </button>
        </div>
      </div>

      {/* Selector numérico de las 6 paradas */}
      <div className="audioguide-stops-bar">
        {AUDIO_TOUR_STOPS.map((st, idx) => (
          <button
            key={st.id}
            className={`audioguide-stop-dot ${idx === activeStopIndex ? 'active' : ''}`}
            onClick={() => onSelectStop(idx)}
            title={`Parada ${st.number}: ${st.title}`}
          >
            {st.number}
          </button>
        ))}
      </div>

      {/* Título y subtítulo de la parada */}
      <div>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#f8fafc' }}>{stop.title}</div>
        <div style={{ fontSize: 11, color: '#fbbf24', marginTop: 1 }}>{stop.subtitle}</div>
      </div>

      {/* Barra de progreso del audio neuronal */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#cbd5e1', minWidth: 30 }}>
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={currentTime}
          onChange={handleSeek}
          style={{ flex: 1, accentColor: '#f59e0b' }}
        />
        <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#94a3b8', minWidth: 30 }}>
          {formatTime(duration)}
        </span>
      </div>

      {/* Transcripción científica */}
      <div className="audioguide-transcript">{stop.narration}</div>

      {/* Controles de reproducción */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <div className="btn-row">
          <button
            className="btn"
            disabled={activeStopIndex === 0}
            onClick={() => onSelectStop(Math.max(0, activeStopIndex - 1))}
            title="Parada anterior"
          >
            <ChevronLeft size={13} />
          </button>
          <button className="btn active" onClick={handlePlayPause}>
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? 'Pausar' : 'Escuchar'}</span>
          </button>
          {(isPlaying || currentTime > 0) && (
            <button className="btn danger" onClick={stopAudio} title="Detener narración">
              <Square size={11} />
            </button>
          )}
          <button
            className="btn"
            disabled={activeStopIndex === AUDIO_TOUR_STOPS.length - 1}
            onClick={() => onSelectStop(Math.min(AUDIO_TOUR_STOPS.length - 1, activeStopIndex + 1))}
            title="Siguiente parada"
          >
            <ChevronRight size={13} />
          </button>
        </div>

        <div className="btn-row" style={{ gap: 3 }}>
          <Volume2 size={12} color="#94a3b8" style={{ alignSelf: 'center' }} />
          {[0.85, 1.0, 1.15].map((r) => (
            <button
              key={r}
              className={`btn ${rate === r ? 'active' : ''}`}
              style={{ padding: '3px 5px', fontSize: 10 }}
              onClick={() => setRate(r)}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {/* Auto-avance y modo GPS in situ */}
      <div className="audioguide-footer">
        <label className="toggle-row" style={{ fontSize: 11 }}>
          <span>Avance automático de ruta</span>
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={(e) => setAutoAdvance(e.target.checked)}
          />
        </label>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <button
            className={`btn ${gpsProximityEnabled ? 'active' : ''}`}
            onClick={() => onToggleGpsProximity(!gpsProximityEnabled)}
            title="Activa la detección automática de paradas por GPS cuando caminas por Alcalá la Vieja"
          >
            <Radio size={12} />
            <span>{gpsProximityEnabled ? 'GPS in situ: ACTIVO' : 'Activar GPS in situ'}</span>
          </button>
          <button
            className="btn"
            onClick={() => onSimulateProximityStop((activeStopIndex + 1) % AUDIO_TOUR_STOPS.length)}
            title="Simula que llegas físicamente a la siguiente parada en el yacimiento"
          >
            <MapPin size={11} /> Simular llegada
          </button>
        </div>

        {nearestStopInfo && (
          <div style={{ fontSize: 10, color: '#7dd3fc' }}>
            Parada más cercana por GPS: <strong>#{nearestStopInfo.stop.number} {nearestStopInfo.stop.title}</strong> ({Math.round(nearestStopInfo.distanceM)} m)
          </div>
        )}
        <div style={{ fontSize: 10, color: '#94a3b8' }}>
          Fuentes: {stop.sources.join(' · ')}
        </div>
      </div>
    </section>
  );
};
