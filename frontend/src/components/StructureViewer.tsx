import { useEffect, useMemo, useRef, useState } from 'react';
import * as $3Dmol from '3dmol';
import type {
  AtomSelectionSpec,
  AtomSpec,
  CartoonStyleSpec,
  ColorschemeSpec,
  GLViewer,
} from '3dmol/build/types/3Dmol';
import type { LigandSummary, Residue, SS } from '../types';
import { SS_COLOR, SS_NAME } from '../types';
import {
  REFERENCE_MOTIFS,
  type MotifId,
  type MotifPartId,
} from '../motifs3d';
import {
  IconCamera,
  IconClose,
  IconCrosshair,
  IconFullscreen,
  IconLayers,
  IconMinimize,
  IconMoon,
  IconPause,
  IconPlay,
  IconResetZoom,
  IconRotate,
  IconSliders,
  IconSun,
  IconTag,
} from './Icons';

export type ColorMode = 'predicted' | 'experimental';
export type RenderStyle = 'cartoon' | 'pocket' | 'sidechains' | 'allAtom' | 'surface';
export type ColorScheme = 'secondary' | 'confidence' | 'rainbow' | 'hydrophobicity';
export type StudioTheme = 'light' | 'dark';

export interface FocusSegment {
  type: SS;
  start: number;
  end: number;
  label: string;
}

interface Props {
  pdb: string | null;
  chain: string | null;
  resNums: number[];
  residues: Residue[] | null;
  expSS?: (SS | null)[];
  mode: ColorMode;
  selected: number | null;
  onSelectResidue?: (index: number | null) => void;
  pdbId?: string | null;
  ligands?: LigandSummary[];
  focusSegment?: FocusSegment | null;
  onFocusSegment?: (segment: FocusSegment | null) => void;
  onTrySample?: (pdbId: string) => void;
}

type ChemClass = 'hydrophobic' | 'polar' | 'basic' | 'acidic' | 'other';

const HYDROPHOBICITY: Record<string, ChemClass> = {
  A: 'hydrophobic', V: 'hydrophobic', L: 'hydrophobic', I: 'hydrophobic', M: 'hydrophobic',
  F: 'hydrophobic', W: 'hydrophobic', P: 'hydrophobic',
  S: 'polar', T: 'polar', N: 'polar', Q: 'polar', Y: 'polar', C: 'polar', G: 'polar',
  K: 'basic', R: 'basic', H: 'basic',
  D: 'acidic', E: 'acidic',
};

const HYDROPHOBICITY_COLOR: Record<ChemClass, string> = {
  hydrophobic: '#d97706',
  polar: '#0284c7',
  basic: '#2563eb',
  acidic: '#c8374b',
  other: '#64748b',
};

const SCORE_COLOR_HIGH = '#0f766e';
const SCORE_COLOR_MID = '#d97706';
const SCORE_COLOR_LOW = '#be123c';

const STUDIO_BG: Record<StudioTheme, { canvas: string; outline: number; labelBg: string; labelFg: string; border: string; ghost: string }> = {
  light: {
    canvas: '#f8fafc',
    outline: 0x0f172a,
    labelBg: '#ffffff',
    labelFg: '#0f172a',
    border: '#cbd5e1',
    ghost: '#cbd5e1',
  },
  dark: {
    canvas: '#0b1820',
    outline: 0x020617,
    labelBg: '#0f172a',
    labelFg: '#f8fafc',
    border: '#334155',
    ghost: '#334155',
  },
};

function confidenceColor(residue: Residue | undefined): string {
  if (!residue) return '#64748b';
  const score = residue.probs[residue.label] ?? 0;
  if (score >= 0.8) return SCORE_COLOR_HIGH;
  if (score >= 0.5) return SCORE_COLOR_MID;
  return SCORE_COLOR_LOW;
}

function residueAtomColor(
  index: number,
  colorScheme: ColorScheme,
  mode: ColorMode,
  residues: Residue[] | null,
  expSS?: (SS | null)[],
  hasModel = true,
): string | null {
  if (!hasModel) return '#64748b';
  const residue = residues?.[index];
  if (colorScheme === 'confidence') return confidenceColor(residue);
  if (colorScheme === 'hydrophobicity') {
    const cls = residue ? HYDROPHOBICITY[residue.aa] ?? 'other' : 'other';
    return HYDROPHOBICITY_COLOR[cls];
  }
  const ss = mode === 'experimental' ? expSS?.[index] ?? null : residue?.label ?? null;
  return ss ? SS_COLOR[ss] : '#64748b';
}

function detectFormat(text: string): 'cif' | 'pdb' {
  const head = text.slice(0, 800);
  if (/^\s*data_/m.test(head) || /_atom_site\./.test(head)) return 'cif';
  return 'pdb';
}

function extractContiguousSegments(
  residues: Residue[] | null,
  expSS: (SS | null)[] | undefined,
  mode: ColorMode,
): FocusSegment[] {
  const len = mode === 'experimental' ? (expSS?.length ?? 0) : (residues?.length ?? 0);
  if (len === 0) return [];
  const stateAt = (idx: number): SS => {
    if (mode === 'experimental') return expSS?.[idx] ?? 'C';
    return residues?.[idx]?.label ?? 'C';
  };

  const runs: { type: SS; start: number; end: number }[] = [];
  let curType = stateAt(0);
  let start = 0;
  for (let i = 1; i < len; i += 1) {
    const t = stateAt(i);
    if (t !== curType) {
      runs.push({ type: curType, start, end: i - 1 });
      curType = t;
      start = i;
    }
  }
  runs.push({ type: curType, start, end: len - 1 });

  let hIdx = 0;
  let eIdx = 0;
  const out: FocusSegment[] = [];
  for (const r of runs) {
    const length = r.end - r.start + 1;
    if (r.type === 'H' && length >= 4) {
      hIdx += 1;
      out.push({ ...r, label: `α${hIdx}` });
    } else if (r.type === 'E' && length >= 3) {
      eIdx += 1;
      out.push({ ...r, label: `β${eIdx}` });
    }
  }
  return out;
}

const BACKBONE_ATOMS = new Set(['N', 'CA', 'C', 'O']);
const HBOND_ATOMS = new Set(['O', 'N']);
const WATER_RESN = new Set(['HOH', 'WAT', 'DOD']);

function ligandSelection(lig: LigandSummary): AtomSelectionSpec {
  const num = Number.parseInt(lig.residue, 10);
  if (Number.isFinite(num)) {
    return { chain: lig.chain, resi: num, hetflag: true };
  }
  return { chain: lig.chain, resn: lig.id, hetflag: true };
}

export default function StructureViewer({
  pdb,
  chain,
  resNums,
  residues,
  expSS,
  mode,
  selected,
  onSelectResidue,
  pdbId,
  ligands = [],
  focusSegment = null,
  onFocusSegment,
  onTrySample,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<GLViewer | null>(null);
  const baseSlabRef = useRef<{ near: number; far: number } | null>(null);

  const [hoveredRes, setHoveredRes] = useState<{
    index: number;
    resn: string;
    resi: number;
    chain: string;
  } | null>(null);

  const [renderStyle, setRenderStyle] = useState<RenderStyle>('cartoon');
  const [colorScheme, setColorScheme] = useState<ColorScheme>('secondary');
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('light');
  const [showOutlines, setShowOutlines] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showHetatm, setShowHetatm] = useState(true);
  const [slabPct, setSlabPct] = useState(100);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [focusedLigand, setFocusedLigand] = useState<LigandSummary | null>(null);

  // Reference Motif Anatomy state when no full PDB is loaded
  const [activeMotif, setActiveMotif] = useState<MotifId>('helix');
  const [activePart, setActivePart] = useState<MotifPartId>('all');

  const onSelectRef = useRef(onSelectResidue);
  onSelectRef.current = onSelectResidue;
  const resNumsRef = useRef(resNums);
  resNumsRef.current = resNums;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const partsList = useMemo(
    () => extractContiguousSegments(residues, expSS, mode),
    [residues, expSS, mode],
  );

  // Sync motif suggestion from parent when residues change in Sequence-Only mode
  useEffect(() => {
    if (pdb || !residues || selected === null) return;
    const lbl = residues[selected]?.label;
    if (lbl === 'H') setActiveMotif('helix');
    else if (lbl === 'E') setActiveMotif('sheet');
    else if (lbl === 'C') setActiveMotif('turn');
  }, [pdb, selected, residues]);

  // Clear ligand/slab state when PDB entry changes
  useEffect(() => {
    setFocusedLigand(null);
    setSlabPct(100);
    baseSlabRef.current = null;
  }, [pdb, chain]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Initialize GLViewer once on mount
  useEffect(() => {
    const el = containerRef.current;
    if (!el || viewerRef.current) return;

    try {
      const v = $3Dmol.createViewer(el, {
        backgroundColor: STUDIO_BG.light.canvas,
        antialias: true,
        cartoonQuality: 10,
      });
      viewerRef.current = v;
    } catch (err) {
      console.error('Failed to initialize 3Dmol WebGL viewer:', err);
    }

    return () => {
      const v = viewerRef.current;
      if (v) {
        try {
          v.spin(false);
          v.clear();
        } catch {
          // ignore cleanup failures on detached WebGL context
        }
        viewerRef.current = null;
      }
    };
  }, []);

  // Track pointer down vs drag-release so dragging does not accidentally select residues
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onDown = (e: PointerEvent) => {
      pointerDownPos.current = { x: e.clientX, y: e.clientY };
    };
    el.addEventListener('pointerdown', onDown, { passive: true });
    return () => el.removeEventListener('pointerdown', onDown);
  }, []);

  // Resize observer keeps canvas sharp across side-by-side breakpoints & fullscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      try {
        viewerRef.current?.resize();
      } catch {
        // ignore resize errors before context ready
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Toggle spin safely
  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;
    try {
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (isSpinning && !reducedMotion) {
        v.spin('y', 0.45);
      } else {
        v.spin(false);
      }
    } catch {
      // ignore
    }
  }, [isSpinning]);

  // Apply canvas theme & global outline clarity
  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;
    const palette = STUDIO_BG[studioTheme];
    try {
      v.setBackgroundColor(palette.canvas, 1);
      v.setViewStyle(
        showOutlines
          ? { style: 'outline', color: palette.outline, width: 0.035 }
          : { style: 'none' },
      );
      v.render();
    } catch {
      // ignore
    }
  }, [studioTheme, showOutlines, pdb, activeMotif]);

  // Load PDB model OR Reference Motif into GLViewer
  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;

    v.clear();
    setHoveredRes(null);
    baseSlabRef.current = null;

    if (pdb && chain) {
      const format = detectFormat(pdb);
      try {
        v.addModel(pdb, format);
        v.setClickable({}, true, (atom: AtomSpec, _viewer: GLViewer, event: MouseEvent) => {
          if (pointerDownPos.current && event) {
            const dx = event.clientX - pointerDownPos.current.x;
            const dy = event.clientY - pointerDownPos.current.y;
            if (Math.hypot(dx, dy) > 5) return;
          }
          if (!atom || atom.resi === undefined) return;
          const idx = resNumsRef.current.indexOf(atom.resi);
          if (idx !== -1) {
            onSelectRef.current?.(selectedRef.current === idx ? null : idx);
          }
        });
        v.setHoverable(
          {},
          true,
          (atom: AtomSpec) => {
            if (!atom || atom.resi === undefined) return;
            const idx = resNumsRef.current.indexOf(atom.resi);
            if (idx !== -1) {
              setHoveredRes({
                index: idx,
                resn: atom.resn || 'RES',
                resi: atom.resi,
                chain: atom.chain || '',
              });
            }
          },
          () => setHoveredRes(null),
        );
        v.zoomTo({ chain });
        v.fitSlab({});
        const initSlab = v.getSlab();
        if (initSlab && Number.isFinite(initSlab.near) && Number.isFinite(initSlab.far)) {
          const span = Math.max(24, initSlab.far - initSlab.near);
          const mid = (initSlab.near + initSlab.far) / 2;
          baseSlabRef.current = { near: mid - span / 2, far: mid + span / 2 };
        }
        v.render();
      } catch (err) {
        console.error('Error loading PDB into 3Dmol:', err);
      }
      return;
    }

    // Empty / Sequence-only mode -> Load real 1.8 A Reference Motif coordinates
    const motif = REFERENCE_MOTIFS[activeMotif];
    try {
      v.addModel(motif.pdb, 'pdb');
      v.zoomTo();
      v.fitSlab({});
      const initSlab = v.getSlab();
      if (initSlab && Number.isFinite(initSlab.near) && Number.isFinite(initSlab.far)) {
        const span = Math.max(18, initSlab.far - initSlab.near);
        const mid = (initSlab.near + initSlab.far) / 2;
        baseSlabRef.current = { near: mid - span / 2, far: mid + span / 2 };
      }
      v.render();
    } catch (err) {
      console.error('Error loading reference motif into 3Dmol:', err);
    }
  }, [pdb, chain, activeMotif]);

  // Apply styles, H-bonds, 5 A pocket isolation, parts focus & 3D labels cleanly
  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;

    const palette = STUDIO_BG[studioTheme];

    try {
      v.removeAllSurfaces();
      v.removeAllShapes();
      v.removeAllLabels();
      v.setViewStyle(
        showOutlines
          ? { style: 'outline', color: palette.outline, width: 0.035 }
          : { style: 'none' },
      );
    } catch {
      return;
    }

    // ── BRANCH A: Reference Structural Motif Anatomy Mode (no PDB loaded) ──
    if (!pdb || !chain) {
      const motif = REFERENCE_MOTIFS[activeMotif];
      const partSpec = motif.parts.find((p) => p.id === activePart);

      try {
        if (activePart === 'all') {
          v.setStyle(
            {},
            {
              cartoon: { color: motif.accent, arrows: true, thickness: 0.34, width: 1.4, opacity: 0.88 },
              stick: { radius: 0.14, colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon' },
            },
          );
          v.setStyle(
            { predicate: (a) => BACKBONE_ATOMS.has(a.atom ?? '') },
            {
              stick: { radius: 0.18, colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon' },
            },
          );
        } else if (activePart === 'backbone') {
          v.setStyle({}, { stick: { hidden: true }, cartoon: { color: palette.ghost, opacity: 0.3 } });
          v.setStyle(
            { predicate: (a) => BACKBONE_ATOMS.has(a.atom ?? '') },
            {
              cartoon: { color: motif.accent, thickness: 0.36, arrows: true },
              stick: { radius: 0.22, colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon' },
              sphere: { scale: 0.24, colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon' },
            },
          );
        } else if (activePart === 'hbonds') {
          v.setStyle(
            {},
            {
              cartoon: { color: motif.accent, arrows: true, opacity: 0.25 },
              stick: { radius: 0.08, opacity: 0.22, color: palette.ghost },
            },
          );
          v.setStyle(
            { predicate: (a) => BACKBONE_ATOMS.has(a.atom ?? '') },
            {
              stick: { radius: 0.17, colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon' },
            },
          );
          v.setStyle(
            { predicate: (a) => HBOND_ATOMS.has(a.atom ?? '') },
            {
              sphere: { radius: 0.42, colorscheme: 'default' },
              stick: { radius: 0.18, colorscheme: 'default' },
            },
          );
        } else if (activePart === 'sidechains') {
          v.setStyle(
            {},
            {
              cartoon: { color: motif.accent, opacity: 0.32, arrows: true },
              stick: { radius: 0.2, colorscheme: 'amino' },
              sphere: { scale: 0.22, colorscheme: 'amino' },
            },
          );
          v.setStyle(
            { predicate: (a) => BACKBONE_ATOMS.has(a.atom ?? '') },
            {
              cartoon: { color: palette.ghost, opacity: 0.32 },
              stick: { radius: 0.09, color: palette.ghost },
            },
          );
        } else if (activePart === 'detail') {
          const focusList = partSpec?.focusResi ?? [];
          v.setStyle(
            {},
            {
              cartoon: { color: palette.ghost, opacity: 0.22, arrows: true },
            },
          );
          if (focusList.length > 0) {
            v.setStyle(
              { resi: focusList },
              {
                cartoon: { color: motif.accent, thickness: 0.35 },
                stick: { radius: 0.22, colorscheme: 'default' },
                sphere: { scale: 0.28, colorscheme: 'default' },
              },
            );
          }
        }

        // Render crystallographic dashed H-bond cylinders in All / H-Bonds / Detail
        if (activePart === 'all' || activePart === 'hbonds' || activePart === 'detail') {
          motif.hbonds.forEach((hb, idx) => {
            v.addCylinder({
              start: { x: hb.from[0], y: hb.from[1], z: hb.from[2] },
              end: { x: hb.to[0], y: hb.to[1], z: hb.to[2] },
              radius: activePart === 'hbonds' ? 0.11 : 0.08,
              dashed: true,
              dashLength: 0.24,
              gapLength: 0.16,
              color: '#0284c7',
            });
            if (showLabels && activePart === 'hbonds' && idx < 4) {
              v.addLabel(`${hb.dist.toFixed(2)} Å`, {
                position: {
                  x: (hb.from[0] + hb.to[0]) / 2,
                  y: (hb.from[1] + hb.to[1]) / 2,
                  z: (hb.from[2] + hb.to[2]) / 2,
                },
                backgroundColor: '#0f766e',
                fontColor: '#ffffff',
                fontSize: 10,
                backgroundOpacity: 0.9,
                inFront: true,
              });
            }
          });
        }

        // Anchor 3D architectural callouts
        if (showLabels) {
          motif.callouts.forEach((c) => {
            v.addLabel(c.text, {
              position: { x: c.xyz[0], y: c.xyz[1], z: c.xyz[2] },
              backgroundColor: palette.labelBg,
              fontColor: palette.labelFg,
              borderColor: c.color,
              borderThickness: 1.5,
              backgroundOpacity: 0.9,
              fontSize: 11,
              inFront: true,
            });
          });
        }

        // Zoom to detail focus or full motif
        if (activePart === 'detail' && partSpec?.focusResi?.length) {
          v.zoomTo({ resi: partSpec.focusResi }, 350);
        } else {
          v.zoomTo({}, 300);
        }
        applySlabToViewer(v, slabPct, baseSlabRef.current);
        v.render();
      } catch (err) {
        console.error('Error styling motif viewer:', err);
      }
      return;
    }

    // ── BRANCH B: Full Protein Structure Mode ──
    const hasModel = Boolean(residues && residues.length === resNums.length);
    const activeChainAtoms = v.selectedAtoms({ chain });
    const resMap: Record<number, { color: string }> = {};

    if (resNums.length > 0) {
      resNums.forEach((rn, i) => {
        const c = residueAtomColor(i, colorScheme, mode, residues, expSS, hasModel);
        if (c) resMap[rn] = { color: c };
      });
    } else if (colorScheme === 'hydrophobicity') {
      const seen = new Set<number>();
      for (const a of activeChainAtoms) {
        if (a.resi !== undefined && !seen.has(a.resi)) {
          seen.add(a.resi);
          const oneLetter = threeToOne(a.resn);
          const cls = HYDROPHOBICITY[oneLetter] ?? 'other';
          resMap[a.resi] = { color: HYDROPHOBICITY_COLOR[cls] };
        }
      }
    }

    const focusResNums = focusSegment
      ? resNums.slice(focusSegment.start, focusSegment.end + 1)
      : [];

    const cartoonStyleFor = (opacity = 1): CartoonStyleSpec => {
      if (colorScheme === 'rainbow') {
        return { color: 'spectrum', arrows: true, style: 'oval', thickness: 0.34, width: 1.45, opacity };
      }
      return {
        colorfunc: (atom: AtomSpec) =>
          resMap[atom.resi ?? -1]?.color ?? (hasModel ? '#64748b' : '#0f766e'),
        arrows: true,
        style: 'oval',
        thickness: 0.34,
        width: 1.45,
        opacity,
      };
    };

    const stickColorSpec = (): { color?: string; colorscheme?: ColorschemeSpec; colorfunc?: (a: AtomSpec) => string } => {
      if (colorScheme === 'rainbow') return { color: 'spectrum' };
      return {
        colorfunc: (atom: AtomSpec) =>
          resMap[atom.resi ?? -1]?.color ?? (hasModel ? '#64748b' : '#0f766e'),
      };
    };

    try {
      // Dim context chains cleanly instead of opaque mud so multi-chain folds read clearly
      v.setStyle(
        { chain, invert: true },
        {
          cartoon: {
            color: palette.ghost,
            opacity: focusSegment || focusedLigand ? 0.14 : 0.28,
            arrows: true,
            thickness: 0.24,
          },
        },
      );

      // Apply selected clarity mode to active chain
      if (renderStyle === 'pocket') {
        // Architectural guide ribbon for outer protein
        v.setStyle(
          { chain, hetflag: false },
          {
            cartoon: {
              ...cartoonStyleFor(0.24),
              thickness: 0.24,
            },
          },
        );

        // Determine pocket anchor selection
        const pocketAnchor: AtomSelectionSpec = focusedLigand
          ? ligandSelection(focusedLigand)
          : selected !== null && resNums[selected] !== undefined
            ? { chain, resi: resNums[selected], hetflag: false }
            : focusResNums.length > 0
              ? { chain, resi: focusResNums, hetflag: false }
              : ligands.length > 0
                ? ligandSelection(ligands[0])
                : { chain, resi: resNums[Math.floor(resNums.length / 2)] ?? 1, hetflag: false };

        // Crisp 5 A surrounding pocket sidechains & backbone in CPK element colors
        v.setStyle(
          { chain, hetflag: false, within: { distance: 5.0, sel: pocketAnchor }, byres: true },
          {
            cartoon: cartoonStyleFor(0.95),
            stick: {
              radius: 0.17,
              colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon',
            },
          },
        );

        // Target highlight inside pocket
        v.setStyle(pocketAnchor, {
          stick: {
            radius: 0.25,
            colorscheme: focusedLigand ? 'greenCarbon' : 'cyanCarbon',
          },
          sphere: { scale: 0.28, colorscheme: 'default' },
        });
      } else if (renderStyle === 'allAtom') {
        v.setStyle(
          { chain, hetflag: false },
          {
            stick: { radius: 0.15, ...stickColorSpec() },
            sphere: { scale: 0.26, ...stickColorSpec() },
          },
        );
      } else if (renderStyle === 'sidechains') {
        v.setStyle(
          { chain, hetflag: false },
          {
            cartoon: cartoonStyleFor(0.85),
            stick: { radius: 0.14, ...stickColorSpec() },
          },
        );
      } else if (renderStyle === 'surface') {
        v.setStyle(
          { chain, hetflag: false },
          {
            cartoon: cartoonStyleFor(0.95),
          },
        );
        v.addSurface(
          $3Dmol.SurfaceType.SES,
          {
            opacity: 0.34,
            color: studioTheme === 'light' ? '#94a3b8' : '#38bdf8',
          },
          { chain, hetflag: false },
        );
      } else {
        // Default crisp 'cartoon' Full Fold
        if (focusResNums.length > 0) {
          v.setStyle(
            { chain, hetflag: false },
            { cartoon: cartoonStyleFor(0.22) },
          );
          v.setStyle(
            { chain, hetflag: false, resi: focusResNums },
            {
              cartoon: cartoonStyleFor(1),
              stick: {
                radius: 0.15,
                colorscheme: studioTheme === 'light' ? 'default' : 'whiteCarbon',
              },
            },
          );
        } else {
          v.setStyle(
            { chain, hetflag: false },
            { cartoon: cartoonStyleFor(1) },
          );
        }
      }

      // Heteroatoms & non-water ligands clearly distinguished with CPK / green carbon + iron spheres
      if (showHetatm) {
        const notWater: AtomSelectionSpec = {
          hetflag: true,
          predicate: (a) => !WATER_RESN.has((a.resn ?? '').trim().toUpperCase()),
        };
        v.setStyle(notWater, {
          stick: { colorscheme: 'greenCarbon', radius: 0.22 },
          sphere: { scale: 0.3, colorscheme: 'default' },
        });
        v.setStyle(
          { hetflag: true, elem: 'FE' },
          { sphere: { radius: 0.85, color: '#f97316' } },
        );
      } else {
        v.setStyle({ hetflag: true }, { stick: { hidden: true }, sphere: { hidden: true } });
      }

      // Highlight focused ligand
      if (focusedLigand) {
        v.setStyle(
          ligandSelection(focusedLigand),
          {
            stick: { colorscheme: 'greenCarbon', radius: 0.28 },
            sphere: { scale: 0.35, colorscheme: 'default' },
          },
        );
      }

      // Selected residue spotlight halo + full sidechain sticks
      if (selected !== null && resNums[selected] !== undefined) {
        const rn = resNums[selected];
        v.addStyle(
          { chain, resi: rn, hetflag: false },
          {
            stick: { color: '#0f766e', radius: 0.25 },
            sphere: { scale: 0.3, colorscheme: 'default' },
          },
        );
        v.addStyle(
          { chain, resi: rn, atom: 'CA' },
          { sphere: { radius: 0.85, color: '#f59e0b', opacity: 0.72 } },
        );
      }

      // 3D Structural Callout Labels for instant clarity
      if (showLabels) {
        if (resNums.length >= 2) {
          const nRes = resNums[0];
          const cRes = resNums[resNums.length - 1];
          v.addLabel(
            `N-Term · ${nRes}`,
            {
              backgroundColor: palette.labelBg,
              fontColor: palette.labelFg,
              borderColor: '#0f766e',
              borderThickness: 1.5,
              backgroundOpacity: 0.88,
              fontSize: 10,
              inFront: true,
            },
            { chain, resi: nRes, atom: 'CA' },
          );
          v.addLabel(
            `C-Term · ${cRes}`,
            {
              backgroundColor: palette.labelBg,
              fontColor: palette.labelFg,
              borderColor: '#64748b',
              borderThickness: 1.5,
              backgroundOpacity: 0.88,
              fontSize: 10,
              inFront: true,
            },
            { chain, resi: cRes, atom: 'CA' },
          );
        }

        if (selected !== null && resNums[selected] !== undefined) {
          const rn = resNums[selected];
          const rObj = residues?.[selected];
          const ssState = mode === 'experimental' ? expSS?.[selected] : rObj?.label;
          const ssLabel = ssState ? SS_NAME[ssState] : 'Residue';
          v.addLabel(
            `${rObj?.aa ?? 'AA'} ${rn} · ${ssLabel}`,
            {
              backgroundColor: '#0f766e',
              fontColor: '#ffffff',
              borderColor: '#ffffff',
              borderThickness: 1,
              backgroundOpacity: 0.94,
              fontSize: 11,
              inFront: true,
            },
            { chain, resi: rn, atom: 'CA' },
          );
        }

        if (focusSegment && focusResNums.length > 0) {
          const midRn = focusResNums[Math.floor(focusResNums.length / 2)];
          v.addLabel(
            `${focusSegment.label} · ${focusSegment.start + 1}–${focusSegment.end + 1}`,
            {
              backgroundColor: SS_COLOR[focusSegment.type],
              fontColor: '#ffffff',
              backgroundOpacity: 0.92,
              fontSize: 11,
              inFront: true,
            },
            { chain, resi: midRn, atom: 'CA' },
          );
        }

        if (showHetatm && (focusedLigand || ligands.length > 0)) {
          const targetLig = focusedLigand ?? ligands[0];
          v.addLabel(
            `${targetLig.id} · Chain ${targetLig.chain} ${targetLig.residue}`,
            {
              backgroundColor: '#065f46',
              fontColor: '#ffffff',
              backgroundOpacity: 0.92,
              fontSize: 10,
              inFront: true,
            },
            ligandSelection(targetLig),
          );
        }
      }

      applySlabToViewer(v, slabPct, baseSlabRef.current);
      v.render();
    } catch (err) {
      console.error('Error applying 3Dmol style:', err);
    }
  }, [
    pdb,
    chain,
    resNums,
    residues,
    expSS,
    mode,
    selected,
    renderStyle,
    colorScheme,
    studioTheme,
    showOutlines,
    showLabels,
    showHetatm,
    slabPct,
    focusSegment,
    focusedLigand,
    ligands,
    activeMotif,
    activePart,
  ]);

  // Smooth zoom when user picks a motif segment or ligand
  useEffect(() => {
    const v = viewerRef.current;
    if (!v || !pdb || !chain) return;
    try {
      if (focusedLigand) {
        v.zoomTo(ligandSelection(focusedLigand), 420);
      } else if (focusSegment) {
        const spanRes = resNums.slice(focusSegment.start, focusSegment.end + 1);
        if (spanRes.length > 0) {
          v.zoomTo({ chain, resi: spanRes }, 420);
        }
      }
    } catch {
      // ignore zoom failures
    }
  }, [focusSegment, focusedLigand, pdb, chain, resNums]);

  const handleResetView = () => {
    const v = viewerRef.current;
    if (!v) return;
    setIsSpinning(false);
    setFocusedLigand(null);
    onFocusSegment?.(null);
    setSlabPct(100);
    try {
      if (pdb && chain) {
        v.zoomTo({ chain }, 400);
      } else {
        setActivePart('all');
        v.zoomTo({}, 400);
      }
      v.fitSlab({});
      v.render();
    } catch {
      // ignore
    }
  };

  const handleFocusSelected = () => {
    const v = viewerRef.current;
    if (!v || !pdb || !chain || selected === null || resNums[selected] === undefined) return;
    try {
      v.zoomTo({ chain, resi: resNums[selected] }, 380);
    } catch {
      // ignore
    }
  };

  const handleScreenshot = () => {
    const v = viewerRef.current;
    if (!v) return;
    try {
      const uri = v.pngURI();
      const a = document.createElement('a');
      a.href = uri;
      a.download = pdbId
        ? `${pdbId}_chain_${chain || 'A'}_${renderStyle}.png`
        : `foldspace_${activeMotif}_motif.png`;
      a.click();
    } catch (err) {
      console.error('Snapshot export failed:', err);
    }
  };

  const handleToggleFullscreen = () => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (!document.fullscreenElement) {
      wrap.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSelectMotif = (motifId: MotifId) => {
    setActiveMotif(motifId);
    setActivePart('all');
  };

  const activeMotifSpec = REFERENCE_MOTIFS[activeMotif];
  const hoveredResidueObj = hoveredRes ? residues?.[hoveredRes.index] : undefined;
  const hoveredState: SS | null = hoveredRes
    ? mode === 'experimental'
      ? expSS?.[hoveredRes.index] ?? null
      : hoveredResidueObj?.label ?? null
    : null;

  const isDarkCanvas = studioTheme === 'dark';

  return (
    <div
      className={`viewer-wrap ${isFullscreen ? 'is-fullscreen' : ''} ${isDarkCanvas ? 'canvas-dark' : 'canvas-light'}`}
      ref={wrapRef}
    >
      {/* Top Bar: Identity + Global 3D Clarity Controls */}
      <div className="viewer-topline">
        <div className="viewer-identity">
          {pdb ? (
            <>
              <span className="status-indicator" aria-hidden="true" />
              <span className="pdb-id-tag">PDB {pdbId || 'CUSTOM'}</span>
              <span className="chain-tag">Chain {chain}</span>
              <span className="res-count-tag">{resNums.length} residues</span>
              {focusSegment && (
                <button
                  type="button"
                  className="active-focus-pill"
                  onClick={() => onFocusSegment?.(null)}
                  title="Clear isolated motif"
                >
                  <span>Isolated {focusSegment.label} ({focusSegment.start + 1}–{focusSegment.end + 1})</span>
                  <IconClose size={12} />
                </button>
              )}
              {focusedLigand && (
                <button
                  type="button"
                  className="active-focus-pill is-ligand"
                  onClick={() => setFocusedLigand(null)}
                  title="Clear ligand pocket isolation"
                >
                  <span>Pocket {focusedLigand.id} ({focusedLigand.chain}:{focusedLigand.residue})</span>
                  <IconClose size={12} />
                </button>
              )}
            </>
          ) : (
            <>
              <span className="motif-origin-badge">
                REFERENCE MOTIF · PDB 1UBQ (1.8 Å)
              </span>
              <span className="res-count-tag">{activeMotifSpec.badge}</span>
            </>
          )}
        </div>

        <div className="viewer-actions-top">
          <button
            type="button"
            className={`v-btn ${showOutlines ? 'active' : ''}`}
            onClick={() => setShowOutlines((s) => !s)}
            aria-pressed={showOutlines}
            title="Toggle crisp edge silhouette outlines around structural folds"
          >
            <IconLayers size={14} />
            <span>Outlines</span>
          </button>

          <button
            type="button"
            className={`v-btn ${showLabels ? 'active' : ''}`}
            onClick={() => setShowLabels((s) => !s)}
            aria-pressed={showLabels}
            title="Toggle 3D callout labels on termini, motifs, and selected residues"
          >
            <IconTag size={14} />
            <span>Labels</span>
          </button>

          <button
            type="button"
            className="v-btn"
            onClick={() => setStudioTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title={studioTheme === 'light' ? 'Switch 3D canvas to high-contrast dark studio' : 'Switch 3D canvas to publication light studio'}
          >
            {studioTheme === 'light' ? <IconMoon size={14} /> : <IconSun size={14} />}
            <span>{studioTheme === 'light' ? 'Dark Lab' : 'Light Studio'}</span>
          </button>

          <button
            type="button"
            className={`v-btn ${isSpinning ? 'active' : ''}`}
            onClick={() => setIsSpinning((s) => !s)}
            aria-pressed={isSpinning}
            title="Toggle slow Y-axis rotation"
          >
            {isSpinning ? <IconPause size={14} /> : <IconPlay size={14} />}
            <span>{isSpinning ? 'Pause' : 'Spin'}</span>
          </button>

          {pdb && selected !== null && (
            <button
              type="button"
              className="v-btn"
              onClick={handleFocusSelected}
              title="Center camera on currently selected residue"
            >
              <IconCrosshair size={14} />
              <span>Center</span>
            </button>
          )}

          <button
            type="button"
            className="v-btn"
            onClick={handleResetView}
            title="Reset camera framing, slab depth, and part isolation"
          >
            <IconResetZoom size={14} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            className="v-btn"
            onClick={handleScreenshot}
            title="Download crisp high-res PNG snapshot of current 3D view"
          >
            <IconCamera size={14} />
            <span>PNG</span>
          </button>

          <button
            type="button"
            className="v-btn"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen 3D studio'}
            aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Open fullscreen 3D view'}
          >
            {isFullscreen ? <IconMinimize size={14} /> : <IconFullscreen size={14} />}
          </button>
        </div>
      </div>

      {/* Main WebGL Viewport */}
      <div className="viewer-stage">
        <div
          className="viewer"
          ref={containerRef}
          aria-label={
            pdb
              ? `Interactive 3D molecular viewer for ${pdbId || 'uploaded protein'}, chain ${chain}`
              : `Interactive 3D structural anatomy reference for ${activeMotifSpec.title}`
          }
        />

        {/* Reference Mode Scientific Honesty Pill + Quick Motif Switcher overlay when no PDB is loaded */}
        {!pdb && (
          <div className="motif-stage-banner" role="note">
            <strong>{activeMotifSpec.title}</strong>
            <span>{activeMotifSpec.sourceNote}. Sequence-only predictions do not generate 3D coordinates for pasted sequences.</span>
          </div>
        )}

        {/* Hover HUD Pill inside canvas */}
        {hoveredRes && (
          <div className="viewer-hover-hud" aria-live="polite">
            <span className="hud-resn">{hoveredRes.resn}</span>
            <span className="hud-resi">{hoveredRes.chain}:{hoveredRes.resi}</span>
            {hoveredState && (
              <span className="hud-ss" style={{ background: SS_COLOR[hoveredState] }}>
                {hoveredState} · {SS_NAME[hoveredState]}
              </span>
            )}
            {hoveredResidueObj && (
              <span className="hud-conf">
                Score {Math.round((hoveredResidueObj.probs[hoveredResidueObj.label] ?? 0) * 100)}%
              </span>
            )}
          </div>
        )}

        {/* Active Color Legend Chip inside canvas bottom-left */}
        <div className="viewer-canvas-key" aria-hidden="true">
          {!pdb ? (
            <>
              <span className="key-dot" style={{ background: activeMotifSpec.accent }} />
              <span>Ribbon</span>
              <span className="key-dash" />
              <span>N–H···O=C H-Bond</span>
            </>
          ) : colorScheme === 'secondary' ? (
            <>
              <span className="key-dot" style={{ background: SS_COLOR.H }} /><span>Helix</span>
              <span className="key-dot" style={{ background: SS_COLOR.E }} /><span>Strand</span>
              <span className="key-dot" style={{ background: SS_COLOR.C }} /><span>Coil</span>
            </>
          ) : colorScheme === 'confidence' ? (
            <>
              <span className="key-dot" style={{ background: SCORE_COLOR_HIGH }} /><span>&ge;0.80</span>
              <span className="key-dot" style={{ background: SCORE_COLOR_MID }} /><span>0.50–0.79</span>
              <span className="key-dot" style={{ background: SCORE_COLOR_LOW }} /><span>&lt;0.50</span>
            </>
          ) : colorScheme === 'hydrophobicity' ? (
            <>
              <span className="key-dot" style={{ background: HYDROPHOBICITY_COLOR.hydrophobic }} /><span>Hydrophobic</span>
              <span className="key-dot" style={{ background: HYDROPHOBICITY_COLOR.polar }} /><span>Polar</span>
              <span className="key-dot" style={{ background: HYDROPHOBICITY_COLOR.basic }} /><span>Basic</span>
              <span className="key-dot" style={{ background: HYDROPHOBICITY_COLOR.acidic }} /><span>Acidic</span>
            </>
          ) : (
            <>
              <span className="key-rainbow" />
              <span>N-Term &rarr; C-Term</span>
            </>
          )}
        </div>
      </div>

      {/* Bottom Controls: PDB Layer + Color + Slab OR Motif Part Dissector */}
      {pdb ? (
        <>
          <div className="viewer-toolbar">
            <div className="toolbar-group" role="group" aria-label="3D clarity representation mode">
              <span className="toolbar-label">Layer</span>
              <div className="pill-row">
                {(
                  [
                    ['cartoon', 'Full Fold'],
                    ['pocket', '5 Å Pocket'],
                    ['sidechains', 'Sidechains'],
                    ['allAtom', 'All Atom'],
                    ['surface', 'Surface + Fold'],
                  ] as [RenderStyle, string][]
                ).map(([st, label]) => (
                  <button
                    key={st}
                    type="button"
                    className={`t-btn ${renderStyle === st ? 'active' : ''}`}
                    onClick={() => setRenderStyle(st)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="toolbar-group" role="group" aria-label="Color mapping scheme">
              <span className="toolbar-label">Color</span>
              <div className="pill-row">
                {(
                  [
                    ['secondary', 'H/E/C'],
                    ['confidence', 'Score'],
                    ['hydrophobicity', 'Chemistry'],
                    ['rainbow', 'N→C'],
                  ] as [ColorScheme, string][]
                ).map(([sc, label]) => (
                  <button
                    key={sc}
                    type="button"
                    className={`t-btn ${colorScheme === sc ? 'active' : ''}`}
                    onClick={() => setColorScheme(sc)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="toolbar-group toolbar-slab">
              <label className="toolbar-label" htmlFor="viewer-slab-range">
                <IconSliders size={12} /> Slab {slabPct}%
              </label>
              <input
                id="viewer-slab-range"
                type="range"
                min={15}
                max={100}
                step={5}
                value={slabPct}
                onChange={(e) => setSlabPct(Number(e.target.value))}
                className="slab-slider"
                aria-label="Cross-section depth slab percentage"
                title="Slice depth planes cleanly to inspect buried interior cores"
              />
              {ligands.length > 0 && (
                <button
                  type="button"
                  className={`t-btn ${showHetatm ? 'active' : ''}`}
                  onClick={() => setShowHetatm((s) => !s)}
                  title="Toggle non-protein ligands and cofactors (HETATM)"
                >
                  Ligands
                </button>
              )}
            </div>
          </div>

          {/* Interactive Structural Parts & Ligands Inspector Strip */}
          {(partsList.length > 0 || ligands.length > 0) && (
            <div className="parts-strip" role="group" aria-label="Isolate individual helices, strands, or ligands in 3D">
              <span className="parts-strip-title">Isolate Part</span>
              <button
                type="button"
                className={`part-chip ${!focusSegment && !focusedLigand ? 'active' : ''}`}
                onClick={() => {
                  onFocusSegment?.(null);
                  setFocusedLigand(null);
                  viewerRef.current?.zoomTo({ chain: chain ?? undefined }, 360);
                }}
              >
                All Parts
              </button>

              {partsList.slice(0, 10).map((seg) => {
                const isActive =
                  focusSegment?.label === seg.label &&
                  focusSegment.start === seg.start;
                return (
                  <button
                    key={`${seg.label}-${seg.start}`}
                    type="button"
                    className={`part-chip is-${seg.type.toLowerCase()} ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setFocusedLigand(null);
                      onFocusSegment?.(isActive ? null : seg);
                    }}
                    title={`Isolate ${seg.label} (residues ${seg.start + 1}–${seg.end + 1})`}
                  >
                    <span className="part-dot" style={{ background: SS_COLOR[seg.type] }} />
                    <span>{seg.label}</span>
                    <small>{seg.start + 1}–{seg.end + 1}</small>
                  </button>
                );
              })}

              {ligands.slice(0, 4).map((lig) => {
                const isActive =
                  focusedLigand?.id === lig.id &&
                  focusedLigand.chain === lig.chain &&
                  focusedLigand.residue === lig.residue;
                return (
                  <button
                    key={`${lig.id}:${lig.chain}:${lig.residue}`}
                    type="button"
                    className={`part-chip is-ligand ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onFocusSegment?.(null);
                      if (isActive) {
                        setFocusedLigand(null);
                      } else {
                        setFocusedLigand(lig);
                        setRenderStyle('pocket');
                      }
                    }}
                    title={`Zoom into ${lig.id} (${lig.atomCount} atoms) 5 Å binding pocket`}
                  >
                    <span className="part-dot" style={{ background: '#16a34a' }} />
                    <span>{lig.id}</span>
                    <small>{lig.chain}:{lig.residue}</small>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Motif Dissector Controls for Sequence-Only / Overview Mode */
        <div className="motif-explorer-panel">
          <div className="motif-explorer-row">
            <div className="motif-type-tabs" role="tablist" aria-label="Choose protein structural motif">
              {(['helix', 'sheet', 'turn'] as MotifId[]).map((id) => {
                const m = REFERENCE_MOTIFS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activeMotif === id}
                    className={`motif-tab ${activeMotif === id ? 'active' : ''}`}
                    onClick={() => handleSelectMotif(id)}
                  >
                    <span className="part-dot" style={{ background: m.accent }} />
                    <span>{m.badge}</span>
                  </button>
                );
              })}
            </div>

            {onTrySample && (
              <div className="motif-sample-cta">
                <button type="button" className="t-btn" onClick={() => onTrySample('1UBQ')}>
                  <IconRotate size={12} /> Full 1UBQ Fold
                </button>
                <button type="button" className="t-btn" onClick={() => onTrySample('1MBN')}>
                  1MBN + Heme
                </button>
              </div>
            )}
          </div>

          <div className="parts-strip" role="group" aria-label="Dissect atomic parts of motif">
            <span className="parts-strip-title">Anatomy Layer</span>
            {activeMotifSpec.parts.map((part) => (
              <button
                key={part.id}
                type="button"
                className={`part-chip ${activePart === part.id ? 'active' : ''}`}
                onClick={() => setActivePart(part.id)}
              >
                {part.label}
              </button>
            ))}
          </div>

          <div className="motif-info-strip">
            <p className="motif-part-summary">
              {activeMotifSpec.parts.find((p) => p.id === activePart)?.summary ?? activeMotifSpec.summary}
            </p>
            <div className="motif-metrics">
              {activeMotifSpec.metrics.map((met) => (
                <div key={met.label} className="motif-metric-pill">
                  <span>{met.label}</span>
                  <strong>{met.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function applySlabToViewer(
  v: GLViewer,
  slabPct: number,
  base: { near: number; far: number } | null,
): void {
  if (slabPct >= 100 || !base) {
    v.fitSlab({});
    return;
  }
  const mid = (base.near + base.far) / 2;
  const half = ((base.far - base.near) / 2) * (slabPct / 100);
  v.setSlab(mid - half, mid + half);
}

function threeToOne(resn: string | undefined): string {
  const MAP: Record<string, string> = {
    ALA: 'A', VAL: 'V', LEU: 'L', ILE: 'I', MET: 'M', PHE: 'F', TRP: 'W', PRO: 'P',
    SER: 'S', THR: 'T', ASN: 'N', GLN: 'Q', TYR: 'Y', CYS: 'C', GLY: 'G',
    LYS: 'K', ARG: 'R', HIS: 'H', ASP: 'D', GLU: 'E',
  };
  return resn ? MAP[resn.trim().toUpperCase()] ?? 'X' : 'X';
}
