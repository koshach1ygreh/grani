import React, { useId } from 'react';
import { getTierMeta } from '../game/tiers';
import { SkinId } from '../game/types';

interface CrystalIconProps {
  tier: number;
  skin?: SkinId;
  className?: string;
}

function buildPolygonPoints(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  rotationDeg: number,
  isStar: boolean,
  innerRatio: number
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const totalVerts = isStar ? sides * 2 : sides;
  const rotRad = ((rotationDeg - 90) * Math.PI) / 180;

  for (let i = 0; i < totalVerts; i++) {
    const angle = rotRad + (Math.PI * 2 * i) / totalVerts;
    const r = isStar && i % 2 === 1 ? radius * innerRatio : radius;
    pts.push({
      x: Number((cx + Math.cos(angle) * r).toFixed(2)),
      y: Number((cy + Math.sin(angle) * r).toFixed(2)),
    });
  }
  return pts;
}

function toPointsAttr(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p) => `${p.x},${p.y}`).join(' ');
}

export const CrystalIcon: React.FC<CrystalIconProps> = ({
  tier,
  skin = 'classic',
  className = 'w-10 h-10',
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = getTierMeta(tier);
  const { sides, isStar, innerRatio, innerCut, rotation, hasHalo, hasCoreDot } = meta.geometry;

  const outerPts = buildPolygonPoints(32, 32, 25, sides, rotation, isStar, innerRatio);
  const innerPts = buildPolygonPoints(32, 32, 13.5, Math.min(sides, 8), rotation + 15, false, 1);

  const gradId = `holo_${uid}`;

  // Determine skin palette
  const bodyFill =
    skin === 'hologram'
      ? `url(#${gradId})`
      : skin === 'obsidian'
        ? '#141720'
        : skin === 'alabaster'
          ? '#E2E8F0'
          : meta.color;

  const strokeColor =
    skin === 'hologram'
      ? '#FFFFFF'
      : skin === 'obsidian'
        ? '#F59E0B'
        : skin === 'alabaster'
          ? '#334155'
          : meta.lightColor;

  const lightFacet =
    skin === 'hologram'
      ? '#FFFFFF'
      : skin === 'obsidian'
        ? '#FDE68A'
        : skin === 'alabaster'
          ? '#FFFFFF'
          : meta.lightColor;

  const darkFacet =
    skin === 'hologram'
      ? meta.color
      : skin === 'obsidian'
        ? '#090A0F'
        : skin === 'alabaster'
          ? '#94A3B8'
          : meta.darkColor;

  const accentInlay =
    skin === 'obsidian' ? meta.color : skin === 'alabaster' ? meta.color : lightFacet;

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {skin === 'hologram' && (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={meta.lightColor} stopOpacity="0.95" />
            <stop offset="48%" stopColor={meta.color} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.95" />
          </linearGradient>
        </defs>
      )}

      {/* Optional subtle halo ring for higher/special facets or hologram */}
      {(hasHalo || skin === 'hologram') && (
        <circle
          cx="32"
          cy="32"
          r="28.5"
          fill="none"
          stroke={skin === 'obsidian' ? '#F59E0B' : meta.lightColor}
          strokeWidth={skin === 'hologram' ? '1.3' : '1'}
          strokeDasharray={skin === 'hologram' ? '4 3' : undefined}
          opacity={skin === 'hologram' ? '0.65' : '0.38'}
        />
      )}

      {/* Main outer silhouette */}
      <polygon
        points={toPointsAttr(outerPts)}
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth={skin === 'obsidian' ? '2.1' : '1.9'}
        strokeLinejoin="round"
      />

      {/* Light & Shadow half-facets for 3D depth */}
      {outerPts.length >= 3 && (
        <>
          <polygon
            points={`32,32 ${outerPts[0].x},${outerPts[0].y} ${outerPts[1].x},${outerPts[1].y}`}
            fill={lightFacet}
            opacity={skin === 'obsidian' ? '0.2' : '0.38'}
          />
          <polygon
            points={`32,32 ${outerPts[Math.floor(outerPts.length / 2)].x},${outerPts[Math.floor(outerPts.length / 2)].y} ${outerPts[(Math.floor(outerPts.length / 2) + 1) % outerPts.length].x},${outerPts[(Math.floor(outerPts.length / 2) + 1) % outerPts.length].y}`}
            fill={darkFacet}
            opacity={skin === 'obsidian' ? '0.65' : '0.45'}
          />
        </>
      )}

      {/* Inner facet cuts */}
      {innerCut === 'radial' &&
        outerPts.map((pt, i) =>
          i % 2 === 0 ? (
            <line
              key={i}
              x1="32"
              y1="32"
              x2={pt.x}
              y2={pt.y}
              stroke={strokeColor}
              strokeWidth="1.1"
              opacity={skin === 'obsidian' ? '0.75' : '0.55'}
            />
          ) : null
        )}

      {innerCut === 'concentric' && (
        <polygon
          points={toPointsAttr(innerPts)}
          fill={skin === 'obsidian' ? meta.surfaceTint : accentInlay}
          fillOpacity={skin === 'alabaster' ? '0.28' : '0.24'}
          stroke={strokeColor}
          strokeWidth="1.3"
          opacity="0.85"
        />
      )}

      {innerCut === 'diamond' && (
        <polygon
          points="32,16 48,32 32,48 16,32"
          fill={accentInlay}
          fillOpacity={skin === 'obsidian' ? '0.45' : '0.3'}
          stroke={strokeColor}
          strokeWidth="1.4"
          opacity="0.88"
        />
      )}

      {innerCut === 'lattice' && (
        <>
          <polygon
            points={toPointsAttr(innerPts)}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.2"
            opacity="0.7"
          />
          <line x1="18" y1="18" x2="46" y2="46" stroke={strokeColor} strokeWidth="1.1" opacity="0.55" />
          <line x1="46" y1="18" x2="18" y2="46" stroke={strokeColor} strokeWidth="1.1" opacity="0.55" />
        </>
      )}

      {innerCut === 'chevron' && (
        <>
          <polyline
            points="17,28 32,18 47,28"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.5"
            opacity="0.85"
          />
          <polyline
            points="17,37 32,47 47,37"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.3"
            opacity="0.6"
          />
        </>
      )}

      {innerCut === 'orbital' && (
        <>
          <circle
            cx="32"
            cy="32"
            r="13"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.3"
            opacity="0.8"
          />
          <polygon
            points="32,20 42,32 32,44 22,32"
            fill={accentInlay}
            fillOpacity="0.45"
            stroke={strokeColor}
            strokeWidth="1.2"
          />
        </>
      )}

      {/* Center jewel core */}
      {(hasCoreDot || skin === 'obsidian' || skin === 'alabaster') && (
        <circle
          cx="32"
          cy="32"
          r={skin === 'obsidian' ? '5.2' : '4.2'}
          fill={skin === 'obsidian' || skin === 'alabaster' ? meta.color : '#FFFFFF'}
          stroke={skin === 'obsidian' ? '#FDE68A' : strokeColor}
          strokeWidth="1.1"
          opacity={skin === 'obsidian' || skin === 'alabaster' ? '0.95' : '0.85'}
        />
      )}
    </svg>
  );
};
