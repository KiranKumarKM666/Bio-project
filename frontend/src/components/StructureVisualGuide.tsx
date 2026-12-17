import { useState } from 'react';
import type { LigandSummary } from '../types';
import { IconAtom, IconPalette, IconSliders } from './Icons';

/**
 * StructureVisualGuide — Decoded anatomy of the 3D viewer
 * and the Chou-Fasman prediction pipeline.
 */
export default function StructureVisualGuide({
  ligands = [],
  hasStructure = false,
  onSelectLigand,
}: {
  ligands?: LigandSummary[];
  hasStructure?: boolean;
  onSelectLigand?: (ligand: LigandSummary) => void;
}) {
  const [openSection, setOpenSection] = useState<string | null>('elements');

  const toggle = (key: string) =>
    setOpenSection((prev) => (prev === key ? null : key));

  return (
    <div className="visual-guide" role="region" aria-labelledby="vg-heading">
      <div className="vg-header">
        <span className="vg-kicker">DECODED VISUAL ANATOMY</span>
        <h3 id="vg-heading" className="vg-title">
          Understanding the 3D Structure
        </h3>
        <p className="vg-subtitle">
          A concise key to the 3D representation layers, contour outlines, color lenses, and structure-file components.
          Colors are display conventions and do not represent physical molecular colors.
        </p>
      </div>

      {/* ── 1. VISUAL ELEMENTS ── */}
      <button
        type="button"
        className={`vg-accordion-btn ${openSection === 'elements' ? 'is-open' : ''}`}
        onClick={() => toggle('elements')}
        aria-expanded={openSection === 'elements'}
      >
        <span className="vg-acc-icon"><IconAtom size={16} /></span>
        <span>Visual Elements &amp; Clarity Layers — What You See</span>
        <span className="vg-chevron" aria-hidden="true">{openSection === 'elements' ? '−' : '+'}</span>
      </button>
      {openSection === 'elements' && (
        <div className="vg-accordion-body">
          <div className="vg-element-grid">
            <div className="vg-element-card">
              <div className="vg-el-icon" style={{ color: '#c8374b' }}>
                <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                  <path d="M5 28 Q16 2 27 28" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </div>
              <h4>Ribbons &amp; Contour Outlines</h4>
              <p>
                The cartoon traces the <strong>protein backbone</strong>: helical ribbons indicate α-helices, directional
                arrows show β-strands, and smooth tubes mark loops. Crisp edge outlines separate overlapping folds in 3D depth.
              </p>
            </div>
            <div className="vg-element-card">
              <div className="vg-el-icon" style={{ color: '#0f766e' }}>
                <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                  <circle cx="16" cy="16" r="8" fill="currentColor" opacity="0.25" />
                  <circle cx="16" cy="16" r="4" fill="currentColor" />
                </svg>
              </div>
              <h4>5 Å Binding Pocket &amp; Atoms</h4>
              <p>
                In <em>Pocket (5 Å)</em> or <em>All Atom</em> mode, nearby residues and bound ligands appear as crisp element-colored
                sticks &amp; spheres while distant chains fade back into translucent silhouettes.
              </p>
            </div>
            <div className="vg-element-card">
              <div className="vg-el-icon" style={{ color: '#b45309' }}>
                <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                  <line x1="6" y1="26" x2="26" y2="6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <h4>Sticks, Sidechains &amp; H-Bonds</h4>
              <p>
                Sticks display local covalent connectivity and sidechain (R-group) orientation. In Reference Motif mode, dashed
                cyan cylinders highlight crystallographic donor–acceptor N···O hydrogen-bond distances.
              </p>
            </div>
            <div className="vg-element-card">
              <div className="vg-el-icon" style={{ color: '#059669' }}>
                <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                  <polygon points="16,4 28,28 4,28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                  <circle cx="16" cy="20" r="3" fill="currentColor" />
                </svg>
              </div>
              <h4>Ligands &amp; Cofactors (HETATM)</h4>
              <p>
                HETATM records represent <strong>non-protein components</strong> such as heme rings, cofactors, or bound ions.
                Click any detected ligand chip above or below to isolate its 5 Å coordination environment in 3D.
              </p>
            </div>
            <div className="vg-element-card">
              <div className="vg-el-icon" style={{ color: '#6366f1' }}>
                <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                  <ellipse cx="16" cy="16" rx="14" ry="10" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
              <h4>Translucent Surface &amp; Cross-Section Slab</h4>
              <p>
                <em>Surface</em> renders a soft translucent Solvent-Excluded Surface (SES) over the internal ribbon so pockets remain
                clear. Use the <strong>Slab Depth</strong> slider to slice through dense protein cores cleanly.
              </p>
            </div>
          </div>

          {ligands.length > 0 ? (
            <div className="vg-ligand-list">
              <h4>Non-water ligands detected in this entry ({ligands.length})</h4>
              <div className="vg-ligand-chips">
                {ligands.slice(0, 8).map((ligand) => (
                  <button
                    key={`${ligand.id}:${ligand.chain}:${ligand.residue}`}
                    type="button"
                    className="vg-ligand-chip"
                    onClick={() => onSelectLigand?.(ligand)}
                    disabled={!onSelectLigand}
                    title={`Inspect ${ligand.id} pocket in 3D`}
                  >
                    <strong>{ligand.id}</strong>
                    <span>Chain {ligand.chain} · Res {ligand.residue} · {ligand.atomCount} atoms</span>
                  </button>
                ))}
              </div>
              {ligands.length > 8 && <p className="vg-ligand-more">Showing 8 of {ligands.length} detected components.</p>}
            </div>
          ) : (
            <p className="vg-ligand-list">
              {hasStructure
                ? 'No non-water, non-standard HETATM ligands were detected in this PDB entry.'
                : 'Load a deposited PDB entry (e.g., 1MBN or 2HHB for heme groups) to inspect non-water ligands.'}
            </p>
          )}
        </div>
      )}

      {/* ── 2. COLOR CODING ── */}
      <button
        type="button"
        className={`vg-accordion-btn ${openSection === 'colors' ? 'is-open' : ''}`}
        onClick={() => toggle('colors')}
        aria-expanded={openSection === 'colors'}
      >
        <span className="vg-acc-icon"><IconPalette size={16} /></span>
        <span>Color Coding — Why Each Color</span>
        <span className="vg-chevron" aria-hidden="true">{openSection === 'colors' ? '−' : '+'}</span>
      </button>
      {openSection === 'colors' && (
        <div className="vg-accordion-body">
          <table className="vg-color-table">
            <thead>
              <tr>
                <th>Color</th>
                <th>Meaning</th>
                <th>Interpretation Note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#c8374b' }} /> Crimson</td>
                <td><strong>Alpha-Helix (H)</strong></td>
                <td>Display convention for H assignments; does not encode stability or energy.</td>
              </tr>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#d97706' }} /> Amber</td>
                <td><strong>Beta-Strand (E)</strong></td>
                <td>Display convention for E strands to give high visual separation from helices.</td>
              </tr>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#64748b' }} /> Slate</td>
                <td><strong>Coil / Loop (C)</strong></td>
                <td>Turns, bridges, and irregular loop segments; does not imply intrinsic disorder.</td>
              </tr>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#0f766e' }} /> Emerald Teal</td>
                <td><strong>Higher assigned score (&ge; 0.80)</strong></td>
                <td>Normalized Chou-Fasman propensity margin; not calibrated statistical accuracy.</td>
              </tr>
              <tr>
                <td>
                  <span className="vg-swatch" style={{ background: '#be123c' }} /> Rose / <span className="vg-swatch" style={{ background: '#d97706' }} /> Gold
                </td>
                <td><strong>Lower assigned score (&lt; 0.80)</strong></td>
                <td>Rose marks scores &lt; 0.50 (ambiguous regions); Gold marks 0.50–0.79.</td>
              </tr>
              <tr>
                <td>
                  <span className="vg-swatch" style={{ background: '#d97706' }} />
                  <span className="vg-swatch" style={{ background: '#0284c7' }} />
                  <span className="vg-swatch" style={{ background: '#2563eb' }} />
                  <span className="vg-swatch" style={{ background: '#c8374b' }} />
                </td>
                <td><strong>Hydrophobicity classes</strong></td>
                <td>Gold = hydrophobic core; Sky = polar uncharged; Blue = basic; Crimson = acidic. Residue class map, not solvent area.</td>
              </tr>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#16a34a' }} /> Emerald</td>
                <td><strong>Ligand heteroatoms</strong></td>
                <td>Non-water HETATM carbons render in emerald green with CPK element heteroatoms (N blue, O red, Fe orange).</td>
              </tr>
              <tr>
                <td><span className="vg-swatch" style={{ background: '#0f766e' }} /> Selected Pin</td>
                <td><strong>Active focused residue</strong></td>
                <td>Synchronized 1D sequence cursor highlight shown with 3D callout pin &amp; full sidechain sticks.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ── 3. PREDICTION PIPELINE ── */}
      <button
        type="button"
        className={`vg-accordion-btn ${openSection === 'pipeline' ? 'is-open' : ''}`}
        onClick={() => toggle('pipeline')}
        aria-expanded={openSection === 'pipeline'}
      >
        <span className="vg-acc-icon"><IconSliders size={16} /></span>
        <span>How It Works — Prediction Pipeline</span>
        <span className="vg-chevron" aria-hidden="true">{openSection === 'pipeline' ? '−' : '+'}</span>
      </button>
      {openSection === 'pipeline' && (
        <div className="vg-accordion-body">
          <p className="vg-pipeline-intro">
            The Chou-Fasman baseline converts a primary amino acid sequence into heuristic per-residue propensities.
            Its output is designed for clear educational inspection and within-run ambiguity comparison.
          </p>

          <div className="vg-pipeline">
            <div className="vg-pipe-step">
              <div className="vg-pipe-num">1</div>
              <div className="vg-pipe-content">
                <h4>Input Sequence Parsing</h4>
                <p>Single-letter amino acid codes are validated after optional FASTA header removal; lowercase is normalized cleanly.</p>
              </div>
            </div>
            <div className="vg-pipe-arrow" aria-hidden="true">&rarr;</div>

            <div className="vg-pipe-step">
              <div className="vg-pipe-num">2</div>
              <div className="vg-pipe-content">
                <h4>Propensity Lookup (P&alpha;, P&beta;, Pt)</h4>
                <p>Each standard residue retrieves empirical helix, strand, and turn propensity values from the baseline parameter table.</p>
              </div>
            </div>
            <div className="vg-pipe-arrow" aria-hidden="true">&rarr;</div>

            <div className="vg-pipe-step">
              <div className="vg-pipe-num">3</div>
              <div className="vg-pipe-content">
                <h4>Sliding Window Averaging</h4>
                <p>Centered windows smooth helix propensities over 7 residues and strand/turn propensities over 5 residues.</p>
              </div>
            </div>
            <div className="vg-pipe-arrow" aria-hidden="true">&rarr;</div>

            <div className="vg-pipe-step">
              <div className="vg-pipe-num">4</div>
              <div className="vg-pipe-content">
                <h4>Softmax Normalization &amp; Minimum Runs</h4>
                <p>Soft normalization maps P(H), P(E), and P(C) to sum to 1.0, followed by minimum-length rules (&ge;4 for helix, &ge;3 for strand).</p>
              </div>
            </div>
            <div className="vg-pipe-arrow" aria-hidden="true">&rarr;</div>

            <div className="vg-pipe-step">
              <div className="vg-pipe-num">5</div>
              <div className="vg-pipe-content">
                <h4>1D Track &rarr; 3D Fold Mapping</h4>
                <p>Predicted H/E/C labels color matching residues in an imported RCSB PDB coordinate file without modifying 3D atomic geometry.</p>
              </div>
            </div>
          </div>

          <div className="vg-disclaimer">
            <strong>Limitations:</strong> This propensity baseline is not a deep neural predictor like AlphaFold or ESMFold and does not generate 3D atomic coordinates from sequence.
          </div>
        </div>
      )}
    </div>
  );
}
