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
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [rate, setRate] = useState(1.0);
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  const stop = AUDIO_TOUR_STOPS[activeStopIndex] ?? AUDIO_TOUR_STOPS[0];

  const stopAudio = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsPlaying(false);
    setIsPaused(false);
  };

  const speakStop = (targetStop: TourStop, stopIdx: number, speechRate: number) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(targetStop.narration);
    utt.lang = 'es-ES';
    utt.rate = speechRate;
    utt.pitch = 1.0;

    // Pick best available Spanish voice
    const voices = window.speechSynthesis.getVoices();
    const esVoice =
      voices.find((v) => v.lang.toLowerCase() === 'es-es' && /mónica|jorge|lucia|google|paulina/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es-es')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es'));
    if (esVoice) utt.voice = esVoice;

    utt.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    utt.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      if (autoAdvanceRef.current && stopIdx < AUDIO_TOUR_STOPS.length - 1) {
        onSelectStop(stopIdx + 1);
      }
    };
    utt.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utt;
    window.speechSynthesis.speak(utt);
  };

  // Stop speech when panel closes or component unmounts
  useEffect(() => {
    if (!open) {
      stopAudio();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // If user switches stop while playing (or auto-advance triggers), narrate new stop
  const prevStopRef = useRef(activeStopIndex);
  useEffect(() => {
    if (prevStopRef.current !== activeStopIndex) {
      prevStopRef.current = activeStopIndex;
      if (open && (isPlaying || autoAdvanceRef.current)) {
        speakStop(stop, activeStopIndex, rate);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStopIndex]);

  if (!open) return null;

  const handlePlayPause = () => {
    if (!speechSupported) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      speakStop(stop, activeStopIndex, rate);
    }
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (isPlaying) {
      speakStop(stop, activeStopIndex, newRate);
    }
  };

  return (
    <section
      className="audioguide-panel"
      style={{ left: leftPanelOpen ? 312 : 14 }}
      aria-label="Audioguía científica y ruta guiada"
    >
      <div className="audioguide-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Headphones size={15} color="#fbbf24" />
          <strong>Audioguía Científica · Parada {stop.number}/{AUDIO_TOUR_STOPS.length}</strong>
        </div>
        <button className="btn" style={{ padding: '2px 5px' }} onClick={onClose} title="Cerrar audioguía">
          <X size={13} />
        </button>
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

      {/* Subtítulos / Transcripción científica */}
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
          <button className="btn active" onClick={handlePlayPause} disabled={!speechSupported}>
            {isPlaying && !isPaused ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying && !isPaused ? 'Pausar' : isPaused ? 'Reanudar' : 'Escuchar'}</span>
          </button>
          {isPlaying && (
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
              onClick={() => handleRateChange(r)}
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
