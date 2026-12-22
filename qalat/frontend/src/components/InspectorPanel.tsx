import React, { useState } from 'react';
import { BookOpen, ExternalLink, Info, List } from 'lucide-react';
import {
  ArchitecturalElement,
  BibliographicSource,
  CATEGORY_LABELS,
  EVIDENCE_META,
} from '../types/qalat';

interface InspectorPanelProps {
  selected: ArchitecturalElement | null;
  allElements: ArchitecturalElement[];
  sources: BibliographicSource[];
  onSelectElement: (el: ArchitecturalElement) => void;
}

const PHASE_SHORT_LABELS: Record<string, string> = {
  '850_hyp': '850 (Hip.)',
  '980': '980',
  '1100': '1100',
  '1120': '1120',
  '1300': '1300',
  '1400': '1400',
  present: 'Actual',
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selected,
  allElements,
  sources,
  onSelectElement,
}) => {
  const [tab, setTab] = useState<'inspect' | 'directory' | 'sources'>('inspect');

  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  return (
    <aside className="panel-right">
      <div className="panel-header">
        <div className="btn-row" style={{ gap: 4 }}>
          <button
            className={`btn ${tab === 'inspect' ? 'active' : ''}`}
            onClick={() => setTab('inspect')}
          >
            <Info size={11} /> Evidencia
          </button>
          <button
            className={`btn ${tab === 'directory' ? 'active' : ''}`}
            onClick={() => setTab('directory')}
          >
            <List size={11} /> Estructuras ({allElements.length})
          </button>
          <button
            className={`btn ${tab === 'sources' ? 'active' : ''}`}
            onClick={() => setTab('sources')}
          >
            <BookOpen size={11} /> Fuentes
          </button>
        </div>
      </div>

      <div className="panel-scroll">
        {tab === 'inspect' && (
          <>
            {!selected ? (
              <div className="section-card">
                <div className="section-title">Selecciona un elemento arquitectónico</div>
                <p style={{ margin: 0, color: '#94a3b8', lineHeight: 1.5 }}>
                  Haz clic sobre cualquier torre (T1–T9), lienzo de muralla, puerta suroeste, arco
                  de herradura, aljibe subterráneo, torre albarrana, iglesia o arrabal en la escena
                  3D para consultar su ficha completa de evidencia arqueológica.
                </p>
              </div>
            ) : (
              <div className="section-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13, color: '#f8fafc' }}>{selected.name}</strong>
                  <span
                    className="evidence-badge"
                    style={{ background: EVIDENCE_META[selected.evidence_level].color }}
                  >
                    {selected.evidence_level}
                  </span>
                </div>

                {selected.is_placeholder_geometry && (
                  <div
                    style={{
                      background: 'rgba(120, 53, 15, 0.55)',
                      border: '1px solid rgba(251, 191, 36, 0.4)',
                      borderRadius: 6,
                      padding: '5px 8px',
                      fontSize: 10,
                      color: '#fde68a',
                    }}
                  >
                    <strong>Geometría esquemática provisional:</strong> Anclada a dimensiones
                    publicadas en EPSG:25830; pendiente de digitalización CAD georreferenciada.
                  </div>
                )}

                <div className="field-group">
                  <span className="field-label">1. Identificador único y categoría</span>
                  <span className="field-value">
                    <code>{selected.id}</code> · {CATEGORY_LABELS[selected.category]} ({EVIDENCE_META[selected.evidence_level].label})
                  </span>
                </div>

                <div className="field-group">
                  <span className="field-label">2. Fases históricas</span>
                  <span className="field-value">
                    Origen: <strong>{PHASE_SHORT_LABELS[selected.origin_phase] ?? selected.origin_phase}</strong> · Activo en:{' '}
                    {selected.active_phases.map((p) => PHASE_SHORT_LABELS[p] ?? p).join(', ')}
                  </span>
                </div>

                <div className="field-group">
                  <span className="field-label">3. Fuente geométrica</span>
                  <span className="field-value">{selected.geometry_source}</span>
                </div>

                <div className="field-group">
                  <span className="field-label">4. Posición (ETRS89 / UTM 30N · EPSG:25830)</span>
                  <span className="field-value" style={{ fontFamily: 'monospace', fontSize: 11 }}>
                    X: {selected.position.utm_x.toFixed(1)} m · Y: {selected.position.utm_y.toFixed(1)} m · Z: {selected.position.utm_z.toFixed(1)} m
                  </span>
                </div>

                <div className="field-group">
                  <span className="field-label">5. Dimensiones e incertidumbre de altura</span>
                  <span className="field-value">
                    Planta: {selected.dimensions.width_m} m × {selected.dimensions.depth_m} m<br />
                    Altura conservada: <strong>{selected.dimensions.preserved_height_m} m</strong> ·
                    Altura reconstruida: <strong>{selected.dimensions.reconstructed_height_m} m</strong>{' '}
                    (±{selected.dimensions.height_uncertainty_m} m)
                  </span>
                </div>

                <div className="field-group">
                  <span className="field-label">6. Material constructivo</span>
                  <span className="field-value">{selected.construction_material}</span>
                </div>

                <div className="field-group">
                  <span className="field-label">7. Evidencia arqueológica</span>
                  <span className="field-value">{selected.archaeological_evidence}</span>
                </div>

                <div className="field-group">
                  <span className="field-label">8. Interpretaciones alternativas</span>
                  <ul style={{ margin: '2px 0 0 16px', padding: 0, color: '#cbd5e1', fontSize: 11 }}>
                    {selected.alternative_interpretations.map((alt, i) => (
                      <li key={i} style={{ marginBottom: 3 }}>
                        {alt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="field-group">
                  <span className="field-label">9. Rango de incertidumbre</span>
                  <span className="field-value">
                    Horiz.: ±{selected.uncertainty_range.horizontal_m} m · Vert.: ±
                    {selected.uncertainty_range.vertical_m} m · Cronología:{' '}
                    {selected.uncertainty_range.chronological_years}
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                      {selected.uncertainty_range.confidence_notes}
                    </div>
                  </span>
                </div>

                <div className="field-group" style={{ borderBottom: 'none' }}>
                  <span className="field-label">10. Referencias bibliográficas</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 3 }}>
                    {selected.bibliographic_reference.map((refId) => {
                      const src = sourceMap.get(refId);
                      if (!src) return <span key={refId}>{refId}</span>;
                      return (
                        <div key={refId} style={{ fontSize: 11 }}>
                          <div style={{ color: '#e2e8f0', fontWeight: 600 }}>
                            [{src.id}] {src.author} ({src.year})
                          </div>
                          <div style={{ color: '#94a3b8' }}>{src.title}</div>
                          {src.url && (
                            <a
                              className="source-link"
                              href={src.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Abrir fuente primaria <ExternalLink size={10} />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'directory' && (
          <div className="section-card">
            <div className="section-title">Seleccionar estructura (9 torres y elementos)</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {allElements.map((el) => (
                <button
                  key={el.id}
                  className={`btn ${selected?.id === el.id ? 'active' : ''}`}
                  style={{ justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
                  onClick={() => {
                    onSelectElement(el);
                    setTab('inspect');
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <strong>{el.id}</strong> · {el.name.replace(/^Torre \d+ /, '')}
                  </span>
                  <span
                    className="evidence-badge"
                    style={{ background: EVIDENCE_META[el.evidence_level].color, fontSize: 9 }}
                  >
                    {el.evidence_level}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'sources' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sources.map((src) => (
              <div key={src.id} className="section-card">
                <div style={{ fontWeight: 700, fontSize: 12, color: '#f8fafc' }}>
                  {src.title}
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                  {src.author} ({src.year})
                </div>
                {src.doi && <div style={{ fontSize: 10, color: '#94a3b8' }}>DOI: {src.doi}</div>}
                {src.isbn && <div style={{ fontSize: 10, color: '#94a3b8' }}>ISBN: {src.isbn}</div>}
                <ul style={{ margin: '2px 0 0 15px', padding: 0, fontSize: 11, color: '#94a3b8' }}>
                  {src.key_contributions.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
                {src.url && (
                  <a className="source-link" href={src.url} target="_blank" rel="noreferrer">
                    {src.url}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
