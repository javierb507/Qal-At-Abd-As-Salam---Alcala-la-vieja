import React from 'react';
import {
  Clock,
  ExternalLink,
  Footprints,
  Headphones,
  MapPin,
  Mountain,
  Pause,
  Play,
  Route,
  X,
} from 'lucide-react';
import { VISIT_ROUTES, VisitRoute, RouteWaypoint } from '../data/visitRoutes';

interface RoutesPanelProps {
  open: boolean;
  activeRoute: VisitRoute | null;
  animateWalker: boolean;
  leftPanelOpen: boolean;
  onClose: () => void;
  onSelectRoute: (route: VisitRoute | null) => void;
  onFocusWaypoint: (wp: RouteWaypoint) => void;
  onToggleAnimateWalker: (v: boolean) => void;
  onStartAudioGuide: () => void;
}

export const RoutesPanel: React.FC<RoutesPanelProps> = ({
  open,
  activeRoute,
  animateWalker,
  leftPanelOpen,
  onClose,
  onSelectRoute,
  onFocusWaypoint,
  onToggleAnimateWalker,
  onStartAudioGuide,
}) => {
  if (!open) return null;

  return (
    <section
      className="routes-panel"
      style={{ left: leftPanelOpen ? 312 : 14 }}
      aria-label="Rutas de visita a Alcalá la Vieja"
    >
      <div className="audioguide-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Route size={15} color="#38bdf8" />
          <strong style={{ color: '#bae6fd' }}>Rutas de Visita a Alcalá la Vieja</strong>
        </div>
        <button className="btn" style={{ padding: '2px 5px' }} onClick={onClose} title="Cerrar rutas">
          <X size={13} />
        </button>
      </div>

      {/* Selector de las 4 rutas desde lugares conocidos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {VISIT_ROUTES.map((r) => {
          const isSelected = activeRoute?.id === r.id;
          return (
            <button
              key={r.id}
              className={`route-card-btn ${isSelected ? 'active' : ''}`}
              style={{ borderLeft: `4px solid ${r.color}` }}
              onClick={() => onSelectRoute(r)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 11.5, color: '#f8fafc' }}>{r.originName}</strong>
                <span
                  style={{
                    fontSize: 9,
                    background: 'rgba(51,65,85,0.85)',
                    color: r.color,
                    padding: '1px 6px',
                    borderRadius: 999,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {r.badge}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10, fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
                <span><Footprints size={10} style={{ verticalAlign: 'middle' }} /> {r.distanceKm} km</span>
                <span><Clock size={10} style={{ verticalAlign: 'middle' }} /> {r.durationMin} min</span>
                <span><Mountain size={10} style={{ verticalAlign: 'middle' }} /> +{r.elevationGainM} m</span>
                <span>{r.difficulty}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detalle de la ruta seleccionada */}
      {activeRoute && (
        <div className="route-detail-box">
          <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.45 }}>{activeRoute.summary}</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
              Etapas del recorrido (clic para enfocar)
            </div>
            {activeRoute.waypoints.map((w, idx) => (
              <button
                key={idx}
                className="btn"
                style={{ justifyContent: 'flex-start', padding: '4px 7px', fontSize: 10.5 }}
                onClick={() => onFocusWaypoint(w)}
              >
                <MapPin size={11} color={activeRoute.color} />
                <span>
                  {idx + 1}. {w.label}
                </span>
              </button>
            ))}
          </div>

          <div className="btn-row" style={{ marginTop: 4 }}>
            <button
              className={`btn ${animateWalker ? 'active' : ''}`}
              onClick={() => onToggleAnimateWalker(!animateWalker)}
            >
              {animateWalker ? <Pause size={12} /> : <Play size={12} />}
              <span>{animateWalker ? 'Pausar simulación' : 'Simular recorrido'}</span>
            </button>
            <a
              className="btn active"
              href={activeRoute.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={11} /> Abrir en Google Maps
            </a>
            <button
              className="btn"
              onClick={onStartAudioGuide}
              title="Iniciar la audioguía científica al llegar a la Puerta Suroeste"
            >
              <Headphones size={11} /> Audioguía al llegar
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
