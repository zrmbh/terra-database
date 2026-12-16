import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { COUNTRIES } from '../../data/mappings/countries.js';
import TERRA_GEO from '../../data/maps/terra-geo.json';
import { formatPercent } from '../../utils/format.js';

const VIEW_W = 1280;
const VIEW_H = 822;
const BASE_URL = import.meta.env.BASE_URL || './';

const HEX_R = 14;
const HEX_POINTS = [
  [0, -HEX_R],
  [HEX_R * 0.866, -HEX_R / 2],
  [HEX_R * 0.866, HEX_R / 2],
  [0, HEX_R],
  [-HEX_R * 0.866, HEX_R / 2],
  [-HEX_R * 0.866, -HEX_R / 2],
]
  .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
  .join(' ');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * 泰拉世界地图
 *
 * 底图：设定集《大地巡旅》泰拉诸国行政概略图的公开转载照片（经色彩处理用于深色界面）；
 * 地块轮廓：依据该底图 1280×822 原生像素描摹的坐标（terra-atlas-cn，MIT 代码；游戏地图素材权利归原权利方）。
 * 轮廓仅作阅读索引与点击入口，不代表精确行政边界。
 */
export default function TerraMap({
  counts = {},
  activeId = null,
  hoveredId = null,
  onHoverCountry,
  onSelect,
  focusId = null,
}) {
  const navigate = useNavigate();
  const viewportRef = useRef(null);
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const [dragging, setDragging] = useState(false);
  const [tip, setTip] = useState(null);

  const countries = useMemo(
    () => COUNTRIES.filter((country) => (counts[country.id] || 0) > 0),
    [counts]
  );

  const totalMapped = useMemo(
    () => countries.reduce((acc, country) => acc + (counts[country.id] || 0), 0),
    [countries, counts]
  );

  const goCountry = useCallback(
    (id) => {
      if (onSelect) onSelect(id);
      else navigate(`/country/${id}`);
    },
    [navigate, onSelect]
  );

  /** 屏幕坐标 → SVG 用户坐标 */
  const toUserSpace = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  }, []);

  const zoomAt = useCallback(
    (factor, clientX, clientY) => {
      const anchor = toUserSpace(clientX, clientY);
      setView((prev) => {
        const nextScale = clamp(prev.scale * factor, 0.85, 4);
        if (nextScale === prev.scale) return prev;
        const ux = (anchor.x - prev.tx) / prev.scale;
        const uy = (anchor.y - prev.ty) / prev.scale;
        return { scale: nextScale, tx: anchor.x - ux * nextScale, ty: anchor.y - uy * nextScale };
      });
      setTip(null);
    },
    [toUserSpace]
  );

  const zoomCenter = useCallback(
    (factor) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
    },
    [zoomAt]
  );

  const resetView = useCallback(() => {
    setView({ scale: 1, tx: 0, ty: 0 });
    setTip(null);
  }, []);

  // 滚轮缩放
  useEffect(() => {
    const host = viewportRef.current;
    if (!host) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX, event.clientY);
    };
    host.addEventListener('wheel', onWheel, { passive: false });
    return () => host.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  // 侧栏联动：把对应地区移到视野中心
  useEffect(() => {
    if (!focusId) return;
    const country = countries.find((c) => c.id === focusId);
    const rect = viewportRef.current?.getBoundingClientRect();
    const svg = svgRef.current;
    if (!country || !rect || !svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const screenX = country.map.x * ctm.a + ctm.e;
    const screenY = country.map.y * ctm.d + ctm.f;
    const dx = rect.left + rect.width / 2 - screenX;
    const dy = rect.top + rect.height / 2 - screenY;
    if (Math.abs(dx) > rect.width * 0.22 || Math.abs(dy) > rect.height * 0.22) {
      setView((prev) => ({ ...prev, tx: prev.tx + dx / ctm.a, ty: prev.ty + dy / ctm.d }));
    }
  }, [focusId, countries]);

  // 拖拽平移
  const onPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    dragRef.current = { startX: event.clientX, startY: event.clientY, tx: view.tx, ty: view.ty };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    const svg = svgRef.current;
    if (!drag || !svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const dx = (event.clientX - drag.startX) / ctm.a;
    const dy = (event.clientY - drag.startY) / ctm.d;
    if (Math.abs(event.clientX - drag.startX) > 2 || Math.abs(event.clientY - drag.startY) > 2) {
      setTip(null);
    }
    setView((prev) => ({ ...prev, tx: drag.tx + dx, ty: drag.ty + dy }));
  };

  const endDrag = (event) => {
    dragRef.current = null;
    setDragging(false);
    if (event?.currentTarget?.releasePointerCapture && event.pointerId !== undefined) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const showTip = useCallback(
    (event, country) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      let left;
      let top;
      if (event && typeof event.clientX === 'number' && event.clientX > 0) {
        left = event.clientX - rect.left;
        top = event.clientY - rect.top;
      } else {
        const target = event?.currentTarget;
        const box = target?.getBoundingClientRect?.();
        left = box ? box.left + box.width / 2 - rect.left : 0;
        top = box ? box.top + box.height / 2 - rect.top : 0;
      }
      setTip({ id: country.id, left, top: top - 14 });
      onHoverCountry?.(country.id);
    },
    [onHoverCountry]
  );

  const hideTip = useCallback(() => {
    setTip(null);
    onHoverCountry?.(null);
  }, [onHoverCountry]);

  const hovered = tip ? countries.find((c) => c.id === tip.id) : null;

  return (
    <div className="map-shell">
      <div
        ref={viewportRef}
        className={`map-viewport${dragging ? ' is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(event) => {
          if (dragRef.current) endDrag(event);
        }}
        role="presentation"
      >
        <svg
          ref={svgRef}
          className="map-svg"
          viewBox="90 50 1100 745"
          preserveAspectRatio="xMidYMid meet"
          aria-label="泰拉世界地图"
        >
          <defs>
            <pattern id="terra-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(120,168,186,0.22)" strokeWidth="0.5" />
            </pattern>
            <pattern id="terra-grid-lg" width="128" height="128" patternUnits="userSpaceOnUse">
              <rect width="128" height="128" fill="url(#terra-grid)" />
              <path d="M 128 0 L 0 0 0 128" fill="none" stroke="rgba(120,190,214,0.3)" strokeWidth="0.9" />
            </pattern>
            <radialGradient id="map-vignette" cx="50%" cy="46%" r="62%">
              <stop offset="0%" stopColor="#08141a" stopOpacity="0.08" />
              <stop offset="72%" stopColor="#040a0e" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#03070a" stopOpacity="0.95" />
            </radialGradient>
            <radialGradient id="map-sea" cx="50%" cy="44%" r="70%">
              <stop offset="0%" stopColor="#0c1c24" />
              <stop offset="60%" stopColor="#071219" />
              <stop offset="100%" stopColor="#04090d" />
            </radialGradient>
            <linearGradient id="map-tint" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a2a33" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#031016" stopOpacity="0.62" />
            </linearGradient>
            <filter id="map-paper" x="0" y="0" width="100%" height="100%">
              <feColorMatrix
                type="matrix"
                values="0.34 0.34 0.34 0 0
                        0.42 0.42 0.42 0 0
                        0.5  0.5  0.5  0 0
                        0    0    0    1 0"
              />
              <feComponentTransfer>
                <feFuncR type="gamma" amplitude="0.55" exponent="0.85" offset="0" />
                <feFuncG type="gamma" amplitude="0.72" exponent="0.9" offset="0.02" />
                <feFuncB type="gamma" amplitude="0.82" exponent="0.95" offset="0.04" />
              </feComponentTransfer>
              <feGaussianBlur stdDeviation="0.5" />
            </filter>
          </defs>

          <rect width={VIEW_W} height={VIEW_H} fill="url(#map-sea)" />

          <g transform={`translate(${view.tx} ${view.ty}) scale(${view.scale})`}>
            {/* 设定集地图底图（处理后用于深色界面） */}
            <image
              href={`${BASE_URL}maps/terra-base.jpg`}
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              preserveAspectRatio="none"
              filter="url(#map-paper)"
              opacity="0.78"
            />

            {/* 色调叠加与网格 */}
            <rect width={VIEW_W} height={VIEW_H} fill="url(#map-tint)" />
            <rect width={VIEW_W} height={VIEW_H} fill="url(#terra-grid-lg)" opacity="0.28" />

            {/* 地块：可点击的国家/地区轮廓 */}
            <g className="map-regions">
              {countries.map((country) => {
                const geoKey = country.map.geo;
                const region = geoKey ? TERRA_GEO.regions[geoKey] : null;
                if (!region) return null;
                const isActive = country.id === activeId || country.id === focusId;
                const isHover = country.id === hoveredId;
                const classes = ['map-region'];
                if (isActive) classes.push('is-active');
                if (isHover) classes.push('is-hover');
                return (
                  <path
                    key={country.id}
                    d={region.path}
                    className={classes.join(' ')}
                    fillRule="evenodd"
                    tabIndex={0}
                    role="button"
                    aria-label={`${country.name}，${counts[country.id] || 0} 名干员`}
                    onClick={() => goCountry(country.id)}
                    onPointerDown={(event) => event.stopPropagation()}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        goCountry(country.id);
                      }
                    }}
                    onMouseEnter={(event) => showTip(event, country)}
                    onMouseMove={(event) => {
                      if (tip) showTip(event, country);
                    }}
                    onMouseLeave={hideTip}
                    onFocus={(event) => showTip(event, country)}
                    onBlur={hideTip}
                  />
                );
              })}
            </g>

            {/* 标注：徽标（人数）+ 名称 + 英文 */}
            <g className="map-pins">
              {countries.map((country) => {
                const count = counts[country.id] || 0;
                const isActive = country.id === activeId || country.id === focusId;
                const isHover = country.id === hoveredId;
                const isMarker = !country.map.geo;
                const classes = ['map-pin'];
                if (isActive) classes.push('is-active');
                if (isHover) classes.push('is-hover');
                if (isMarker) classes.push('map-pin--marker');
                const pinX = country.map.x;
                const pinY = country.map.y;
                const iconKey = country.map.geo || country.id;
                const iconFile = iconKey === 'kazdel' ? 'kazdel.svg' : `${iconKey}.png`;
                return (
                  <g
                    key={country.id}
                    className={classes.join(' ')}
                    transform={`translate(${pinX} ${pinY})`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${country.name}，${count} 名干员`}
                    onClick={() => goCountry(country.id)}
                    onPointerDown={(event) => event.stopPropagation()}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        goCountry(country.id);
                      }
                    }}
                    onMouseEnter={(event) => showTip(event, country)}
                    onMouseLeave={hideTip}
                    onFocus={(event) => showTip(event, country)}
                    onBlur={hideTip}
                  >
                    {isMarker ? <circle className="map-pin__dash" r={HEX_R + 18} /> : null}
                    <circle className="map-pin__halo" r={HEX_R + 12} />
                    <circle className="map-pin__plate" r={HEX_R + 4} />
                    <image
                      className="map-pin__icon"
                      href={`${BASE_URL}icons/insignia/${iconFile}`}
                      x={-14}
                      y={-14}
                      width={28}
                      height={28}
                      preserveAspectRatio="xMidYMid meet"
                    />
                    <text className="map-pin__name" y={HEX_R + 18}>
                      {country.name}
                    </text>
                    <text className="map-pin__count" y={HEX_R + 29}>
                      {count} 人
                    </text>
                    <rect className="map-pin__hit" x={-42} y={-22} width={84} height={HEX_R * 2 + 54} />
                  </g>
                );
              })}
            </g>
          </g>

          <rect width={VIEW_W} height={VIEW_H} fill="url(#map-vignette)" pointerEvents="none" />

        </svg>

        {/* 覆盖层 UI */}
        <div className="map-ui map-ui--top-left">
          <div className="map-title">WORLD MAP / TERRA</div>
          <div className="map-subtitle">
            泰拉诸国行政概略图 · 交互索引
            <br />
            仅标注有明确出身地数据的国家与地区
          </div>
          <div className="map-stats">
            <div className="map-stat">
              <strong>{countries.length}</strong>
              地区入口
            </div>
            <div className="map-stat">
              <strong>{totalMapped}</strong>
              纳入统计干员
            </div>
          </div>
        </div>

        <div className="map-ui map-ui--top-right">
          <div className="map-legend">
            <span className="map-legend__item">
              <span className="map-legend__swatch map-legend__swatch--region" />
              国土轮廓（可高亮）
            </span>
            <span className="map-legend__item">
              <span className="map-legend__swatch map-legend__swatch--hex" />
              国徽标记（点击进入）
            </span>
            <span className="map-legend__item">
              <span className="map-legend__swatch map-legend__swatch--marker" />
              无独立地块（城邦 / 深海）
            </span>
          </div>
        </div>

        <div className="map-ui map-ui--bottom-left">
          <div className="map-hint">拖拽平移 · 滚轮缩放 · 点击国土或徽标进入国家分析</div>
          <div className="map-credit">
            底图：《大地巡旅》泰拉诸国行政概略图公开转载 · 地块轮廓：terra-atlas-cn（MIT 代码）·
            非官方示意图，轮廓不代表精确行政边界
          </div>
        </div>

        <div className="map-ui map-ui--bottom-right">
          <div className="map-zoom">
            <button type="button" onClick={() => zoomCenter(1.25)} aria-label="放大">
              +
            </button>
            <button type="button" onClick={() => zoomCenter(1 / 1.25)} aria-label="缩小">
              −
            </button>
            <button type="button" onClick={resetView} aria-label="重置视图" style={{ fontSize: 9 }}>
              R
            </button>
          </div>
          <div className="map-scale">ZOOM ×{view.scale.toFixed(2)}</div>
        </div>

        {hovered && tip ? (
          <div className="map-tooltip" style={{ left: tip.left, top: tip.top }} role="tooltip">
            <div className="map-tooltip__name">
              <span>{hovered.name}</span>
              <span className="map-tooltip__en">{hovered.en}</span>
            </div>
            <div className="map-tooltip__row">
              <span>干员人数</span>
              <strong>{counts[hovered.id] || 0}</strong>
            </div>
            <div className="map-tooltip__row">
              <span>占纳入统计</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                {formatPercent(counts[hovered.id] || 0, totalMapped)}
              </span>
            </div>
            <div className="map-tooltip__row">
              <span>地理分区</span>
              <span>{hovered.region}</span>
            </div>
            <div className="map-tooltip__hint">点击进入国家分析 →</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
