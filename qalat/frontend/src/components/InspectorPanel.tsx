import React, { useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  GitBranch,
  Info,
  List,
} from 'lucide-react';
import {
  ArchitecturalElement,
  BibliographicSource,
  CATEGORY_LABELS,
  EVIDENCE_META,
  EvidenceLevel,
} from '../types/qalat';
import { getStratigraphyForElement } from '../data/stratigraphy';
import { Lang, OKABE_ITO_EVIDENCE_COLORS, UI_STRINGS } from '../utils/i18n';

interface InspectorPanelProps {
  selected: ArchitecturalElement | null;
  allElements: ArchitecturalElement[];
  sources: BibliographicSource[];
  lang: Lang;
  colorblindPalette: boolean;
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

const LEVELS: EvidenceLevel[] = ['E1', 'E2', 'E3', 'E4', 'E5'];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selected,
  allElements,
  sources,
  lang,
  colorblindPalette,
  onSelectElement,
}) => {
  const [tab, setTab] = useState<'inspect' | 'harris' | 'directory' | 'sources'>('inspect');
  const [editOpen, setEditOpen] = useState(false);
  const [draftLevel, setDraftLevel] = useState<EvidenceLevel>('E2');
  const [draftHeight, setDraftHeight] = useState('8.5');
  const [draftEvidence, setDraftEvidence] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const t = UI_STRINGS[lang];
  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  const getLevelColor = (lv: EvidenceLevel) =>
    colorblindPalette ? OKABE_ITO_EVIDENCE_COLORS[lv] : EVIDENCE_META[lv].color;

  const openEditorFor = (el: ArchitecturalElement) => {
    setDraftLevel(el.evidence_level);
    setDraftHeight(String(el.dimensions.reconstructed_height_m));
    setDraftEvidence(el.archaeological_evidence);
    setDraftNote('');
    setEditOpen(true);
  };

  const buildProposalPayload = (el: ArchitecturalElement) => ({
    target_element_id: el.id,
    proposed_at: new Date().toISOString(),
    changes: {
      evidence_level: draftLevel,
      reconstructed_height_m: parseFloat(draftHeight) || el.dimensions.reconstructed_height_m,
      archaeological_evidence: draftEvidence,
      contributor_note: draftNote,
    },
  });

  const downloadProposalJson = (el: ArchitecturalElement) => {
    const payload = buildProposalPayload(el);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qalat_propuesta_${el.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openGitHubProposal = (el: ArchitecturalElement) => {
    const payload = buildProposalPayload(el);
    const title = encodeURIComponent(`data(${el.id}): Propuesta de actualización de ficha arqueológica`);
    const body = encodeURIComponent(
      `### Propuesta colaborativa para \`${el.id}\` (${el.name})\n\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\`\n`
    );
    window.open(
      `https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/new?title=${title}&body=${body}`,
      '_blank'
    );
  };

  const exportBibTeX = () => {
    const entries = sources
      .map((s) => {
        const type = s.journal ? 'article' : s.isbn ? 'book' : 'misc';
        const lines = [
          `@${type}{${s.id.replace(/[^a-zA-Z0-9]/g, '_')},`,
          `  author = {${s.author}},`,
          `  title = {${s.title}},`,
          s.year ? `  year = {${s.year}},` : '',
          s.journal ? `  journal = {${s.journal}},` : '',
          s.volume ? `  volume = {${s.volume}},` : '',
          s.pages ? `  pages = {${s.pages}},` : '',
          s.publisher ? `  publisher = {${s.publisher}},` : '',
          s.doi ? `  doi = {${s.doi}},` : '',
          s.isbn ? `  isbn = {${s.isbn}},` : '',
          s.url ? `  url = {${s.url}},` : '',
          `}`,
        ].filter(Boolean);
        return lines.join('\n');
      })
      .join('\n\n');

    const blob = new Blob([entries], { type: 'application/x-bibtex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qalat_alcala_la_vieja_bibliografia.bib';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportElementPdfSheet = (el: ArchitecturalElement) => {
    const refsHtml = el.bibliographic_reference
      .map((id) => {
        const s = sourceMap.get(id);
        return s ? `<li><strong>[${s.id}]</strong> ${s.author} (${s.year ?? 's.f.'}). <em>${s.title}</em>. ${s.url ?? ''}</li>` : `<li>${id}</li>`;
      })
      .join('');

    const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Ficha Arqueológica QALAT — ${el.id}</title>
<style>
  body { font-family: Georgia, serif; max-width: 780px; margin: 28px auto; color: #1e293b; line-height: 1.5; }
  h1 { border-bottom: 2px solid #b45309; padding-bottom: 6px; font-size: 20px; }
  .meta { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 6px; font-size: 13px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-weight: bold; background: ${getLevelColor(el.evidence_level)}; color: #0f172a; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; margin-top: 18px; }
  @media print { button { display: none; } }
</style></head><body>
  <button onclick="window.print()" style="float:right;padding:6px 12px;cursor:pointer;">Imprimir / Guardar PDF</button>
  <h1>QALAT · Ficha de Evidencia Arqueológica — ${el.id}</h1>
  <div class="meta">
    <strong>${el.name}</strong> &nbsp; <span class="badge">${el.evidence_level} · ${EVIDENCE_META[el.evidence_level].label}</span><br/>
    <strong>Categoría:</strong> ${CATEGORY_LABELS[el.category]} · <strong>Fases activas:</strong> ${el.active_phases.join(', ')}<br/>
    <strong>Coordenadas ETRS89 / UTM 30N (EPSG:25830):</strong> X=${el.position.utm_x} m, Y=${el.position.utm_y} m, Z=${el.position.utm_z} m<br/>
    <strong>Dimensiones:</strong> Planta ${el.dimensions.width_m} × ${el.dimensions.depth_m} m · Conservada ${el.dimensions.preserved_height_m} m · Reconstruida ${el.dimensions.reconstructed_height_m} m (±${el.dimensions.height_uncertainty_m} m)
  </div>
  <h2>Fuente Geométrica</h2><p>${el.geometry_source}</p>
  <h2>Material Constructivo</h2><p>${el.construction_material}</p>
  <h2>Evidencia Arqueológica</h2><p>${el.archaeological_evidence}</p>
  <h2>Interpretaciones Alternativas</h2><ul>${el.alternative_interpretations.map((a) => `<li>${a}</li>`).join('')}</ul>
  <h2>Rango de Incertidumbre</h2><p>Horizontal: ±${el.uncertainty_range.horizontal_m} m · Vertical: ±${el.uncertainty_range.vertical_m} m · Cronología: ${el.uncertainty_range.chronological_years}. ${el.uncertainty_range.confidence_notes}</p>
  <h2>Referencias Bibliográficas</h2><ul>${refsHtml}</ul>
</body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  const harrisUnits = selected
    ? getStratigraphyForElement(selected.id, selected.category, selected.origin_phase)
    : [];

  return (
    <aside className="panel-right" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="panel-header">
        <div className="btn-row" style={{ gap: 4 }}>
          <button
            className={`btn ${tab === 'inspect' ? 'active' : ''}`}
            style={{ padding: '4px 6px' }}
            onClick={() => setTab('inspect')}
          >
            <Info size={11} /> {t.tabEvidence}
          </button>
          <button
            className={`btn ${tab === 'harris' ? 'active' : ''}`}
            style={{ padding: '4px 6px' }}
            onClick={() => setTab('harris')}
            title="Matriz de Harris y lectura estratigráfica de paramentos (Issue #7)"
          >
            <GitBranch size={11} /> {t.tabHarris}
          </button>
          <button
            className={`btn ${tab === 'directory' ? 'active' : ''}`}
            style={{ padding: '4px 6px' }}
            onClick={() => setTab('directory')}
          >
            <List size={11} /> ({allElements.length})
          </button>
          <button
            className={`btn ${tab === 'sources' ? 'active' : ''}`}
            style={{ padding: '4px 6px' }}
            onClick={() => setTab('sources')}
          >
            <BookOpen size={11} /> {t.tabSources}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 13, color: '#f8fafc' }}>{selected.name}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button
                      className="btn"
                      style={{ padding: '2px 5px', fontSize: 10 }}
                      onClick={() => openEditorFor(selected)}
                      title="Proponer corrección o mejora científica (Issue #12)"
                    >
                      <Edit3 size={10} />
                    </button>
                    <button
                      className="btn"
                      style={{ padding: '2px 5px', fontSize: 10 }}
                      onClick={() => exportElementPdfSheet(selected)}
                      title="Abrir ficha científica lista para guardar en PDF"
                    >
                      <FileText size={10} /> PDF
                    </button>
                    <span
                      className="evidence-badge"
                      style={{ background: getLevelColor(selected.evidence_level) }}
                    >
                      {selected.evidence_level}
                    </span>
                  </div>
                </div>

                {/* Editor Colaborativo de Fichas Arqueológicas (Issue #12) */}
                {editOpen && (
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid #38bdf8',
                      borderRadius: 8,
                      padding: 8,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#7dd3fc' }}>
                      {t.proposeEdit} ({selected.id})
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <label style={{ fontSize: 10, color: '#cbd5e1', flex: 1 }}>
                        Nivel E1–E5
                        <select
                          value={draftLevel}
                          onChange={(e) => setDraftLevel(e.target.value as EvidenceLevel)}
                          style={{ width: '100%', marginTop: 2, background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 4, padding: 3 }}
                        >
                          {LEVELS.map((l) => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </label>
                      <label style={{ fontSize: 10, color: '#cbd5e1', flex: 1 }}>
                        Altura rec. (m)
                        <input
                          type="number"
                          step="0.1"
                          value={draftHeight}
                          onChange={(e) => setDraftHeight(e.target.value)}
                          style={{ width: '100%', marginTop: 2, background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 4, padding: 3 }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={draftEvidence}
                      onChange={(e) => setDraftEvidence(e.target.value)}
                      placeholder="Evidencia arqueológica actualizada..."
                      style={{ width: '100%', background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 4, padding: 4, fontSize: 11 }}
                    />
                    <input
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Referencia / justificación del investigador..."
                      style={{ width: '100%', background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 4, padding: 4, fontSize: 11 }}
                    />
                    <div className="btn-row">
                      <button className="btn active" onClick={() => downloadProposalJson(selected)}>
                        <Download size={10} /> Parche JSON
                      </button>
                      <button className="btn" onClick={() => openGitHubProposal(selected)}>
                        <ExternalLink size={10} /> Enviar a GitHub
                      </button>
                      <button className="btn" onClick={() => setEditOpen(false)}>
                        Cerrar
                      </button>
                    </div>
                  </div>
                )}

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

        {/* Pestaña Matriz de Harris y Estratigrafía de Paramentos (Issue #7) */}
        {tab === 'harris' && (
          <div className="section-card">
            <div className="section-title">
              <GitBranch size={12} /> Matriz de Harris · {selected?.id ?? 'Sin selección'}
            </div>
            <div style={{ fontSize: 10.5, color: '#94a3b8' }}>
              Secuencia estratigráfica vertical de Unidades Estratigráficas Murarias (UEM) de más reciente (arriba) a más antigua (abajo).
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginTop: 4 }}>
              {harrisUnits.map((u, idx) => (
                <React.Fragment key={u.ue}>
                  <div
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.85)',
                      border: `1.5px solid ${u.color}`,
                      borderRadius: 7,
                      padding: '6px 9px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 11.5, color: '#f8fafc' }}>{u.ue}</strong>
                      <span style={{ fontSize: 9.5, color: u.color, fontWeight: 700 }}>{u.phase}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#e2e8f0', marginTop: 1 }}>{u.label}</div>
                    <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
                      {u.dating} · {u.material}
                    </div>
                  </div>
                  {idx < harrisUnits.length - 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9.5, color: '#94a3b8' }}>
                      <ArrowDown size={12} color="#64748b" />
                      <span>{u.relationToNext ?? 'posterior a'}</span>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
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
                    style={{ background: getLevelColor(el.evidence_level), fontSize: 9 }}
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
            <button className="btn active" onClick={exportBibTeX} style={{ justifyContent: 'center' }}>
              <Download size={12} /> Exportar bibliografía completa en BibTeX (.bib)
            </button>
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
