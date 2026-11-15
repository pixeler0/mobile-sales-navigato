import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Flame, Gauge } from 'lucide-react';
import { getBenchmarkGrade } from '../utils/deviceEngine.js';
import { DEVICE_IMAGE_MAP } from '../data/deviceImages.js';
import { decodePngDataUri, parseDataUri } from '../utils/pngCanvasDecoder.js';

export function DeviceVisual({ device, customImage, sizeClass = 'w-24 h-28' }) {
  const imageSrc = customImage || device.imageUrl || DEVICE_IMAGE_MAP[device.id] || '';
  const [failureInfo, setFailureInfo] = useState({ src: '', stage: 'direct' });
  const [blobEntry, setBlobEntry] = useState({ src: '', url: '' });
  const [decodedEntry, setDecodedEntry] = useState({ src: '', decoded: null });
  const canvasRef = useRef(null);

  const isDataUri = typeof imageSrc === 'string' && imageSrc.startsWith('data:');
  const isPngData =
    typeof imageSrc === 'string' && /^data:image\/png;base64,/i.test(imageSrc);

  const activeStage = !imageSrc
    ? 'svg'
    : failureInfo.src === imageSrc
      ? failureInfo.stage
      : 'direct';

  const activeBlobUrl =
    activeStage === 'blob' && blobEntry.src === imageSrc ? blobEntry.url : '';
  const activeDecoded =
    activeStage === 'canvas' && decodedEntry.src === imageSrc ? decodedEntry.decoded : null;

  useEffect(() => {
    if (activeStage !== 'blob' || !isDataUri) return undefined;
    let cancelled = false;
    let objectUrl = '';

    Promise.resolve()
      .then(() => {
        const parsed = parseDataUri(imageSrc);
        if (!parsed || typeof Blob === 'undefined' || !URL?.createObjectURL) {
          throw new Error('Blob URL unsupported');
        }
        const blob = new Blob([parsed.bytes], { type: parsed.mime });
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) {
          setBlobEntry({ src: imageSrc, url: objectUrl });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailureInfo({
            src: imageSrc,
            stage: isPngData ? 'canvas' : 'svg'
          });
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl && URL?.revokeObjectURL) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [activeStage, imageSrc, isDataUri, isPngData]);

  useEffect(() => {
    if (activeStage !== 'canvas' || !isPngData) return undefined;
    let cancelled = false;

    decodePngDataUri(imageSrc)
      .then((decoded) => {
        if (!cancelled) {
          setDecodedEntry({ src: imageSrc, decoded });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailureInfo({ src: imageSrc, stage: 'svg' });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeStage, imageSrc, isPngData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeDecoded) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.createImageData(activeDecoded.width, activeDecoded.height);
    imgData.data.set(activeDecoded.rgba);
    ctx.putImageData(imgData, 0, 0);
  }, [activeDecoded]);

  if (activeStage === 'direct') {
    return (
      <div className={`relative ${sizeClass} flex items-center justify-center overflow-hidden rounded-lg`}>
        <img
          src={imageSrc}
          alt={device.name}
          decoding="async"
          className="w-full h-full object-contain rounded-lg p-0.5 drop-shadow-xs select-none"
          onError={() =>
            setFailureInfo({
              src: imageSrc,
              stage: isDataUri ? 'blob' : 'svg'
            })
          }
        />
      </div>
    );
  }

  if (activeStage === 'blob') {
    if (!activeBlobUrl) {
      return (
        <div
          className={`relative ${sizeClass} flex items-center justify-center overflow-hidden rounded-lg bg-slate-100/60`}
          aria-label={device.name}
        />
      );
    }
    return (
      <div className={`relative ${sizeClass} flex items-center justify-center overflow-hidden rounded-lg`}>
        <img
          src={activeBlobUrl}
          alt={device.name}
          decoding="async"
          className="w-full h-full object-contain rounded-lg p-0.5 drop-shadow-xs select-none"
          onError={() =>
            setFailureInfo({
              src: imageSrc,
              stage: isPngData ? 'canvas' : 'svg'
            })
          }
        />
      </div>
    );
  }

  if (activeStage === 'canvas') {
    if (!activeDecoded) {
      return (
        <div
          className={`relative ${sizeClass} flex items-center justify-center overflow-hidden rounded-lg bg-slate-100/60`}
          aria-label={device.name}
        />
      );
    }
    return (
      <div className={`relative ${sizeClass} flex items-center justify-center overflow-hidden rounded-lg`}>
        <canvas
          key={imageSrc}
          ref={canvasRef}
          width={activeDecoded.width}
          height={activeDecoded.height}
          role="img"
          aria-label={device.name}
          className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg p-0.5 drop-shadow-xs select-none"
        />
      </div>
    );
  }

  const d = device.design || {
    style: 'iphone-dual',
    bodyColor: '#475569',
    accentColor: '#94a3b8',
    screenColor: '#0f172a'
  };

  if (d.style === 'fold-book') {
    return (
      <svg
        viewBox="0 0 130 140"
        className={`${sizeClass} drop-shadow-sm select-none`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`foldGrad-${device.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={d.accentColor} />
            <stop offset="50%" stopColor={d.bodyColor} />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
          <linearGradient id={`foldScr-${device.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor={d.screenColor} />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
        </defs>
        <rect
          x="12"
          y="14"
          width="106"
          height="114"
          rx="8"
          fill={`url(#foldGrad-${device.id})`}
          stroke="#cbd5e1"
          strokeWidth="1.4"
        />
        <rect
          x="16"
          y="18"
          width="98"
          height="106"
          rx="5"
          fill={`url(#foldScr-${device.id})`}
        />
        <line
          x1="65"
          y1="15"
          x2="65"
          y2="127"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
          strokeDasharray="3,2"
        />
        <rect x="21" y="26" width="39" height="82" rx="4" fill="rgba(255,255,255,0.12)" />
        <rect x="69" y="26" width="40" height="40" rx="4" fill="rgba(255,255,255,0.16)" />
        <rect x="69" y="70" width="40" height="38" rx="4" fill="rgba(255,255,255,0.1)" />
        <text x="40" y="55" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">
          FOLD
        </text>
        <text
          x="40"
          y="67"
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontSize="6"
          fontWeight="bold"
        >
          {device.maker}
        </text>
      </svg>
    );
  }

  if (d.style === 'flip-clamshell') {
    return (
      <svg
        viewBox="0 0 130 140"
        className={`${sizeClass} drop-shadow-sm select-none`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="12"
          y="42"
          width="58"
          height="62"
          rx="10"
          fill={d.bodyColor}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.4"
        />
        <rect x="16" y="46" width="50" height="36" rx="6" fill="#09090b" />
        <text x="41" y="66" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="800">
          12:30
        </text>
        <circle cx="25" cy="92" r="5" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.2" />
        <circle cx="38" cy="92" r="5" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect
          x="58"
          y="10"
          width="58"
          height="120"
          rx="11"
          fill="#09090b"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        <rect x="61" y="13" width="52" height="114" rx="9" fill={d.screenColor} />
        <line
          x1="61"
          y1="70"
          x2="113"
          y2="70"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
        <circle cx="87" cy="19" r="2.5" fill="#000000" />
        <text
          x="87"
          y="50"
          textAnchor="middle"
          fill="rgba(255,255,255,0.85)"
          fontSize="9"
          fontWeight="800"
        >
          FLIP
        </text>
      </svg>
    );
  }

  const rx = d.style === 'galaxy-ultra' || d.style === 'rugged-tough' ? '4' : '12';

  return (
    <svg
      viewBox="0 0 130 140"
      className={`${sizeClass} drop-shadow-sm select-none`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`bodyGrad-${device.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={d.accentColor} />
          <stop offset="45%" stopColor={d.bodyColor} />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`screenGrad-${device.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="50%" stopColor={d.screenColor} />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
      </defs>

      <rect
        x="14"
        y="10"
        width="62"
        height="120"
        rx={rx}
        fill={`url(#bodyGrad-${device.id})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
      />

      {d.style === 'iphone-pro' && (
        <g>
          <rect
            x="20"
            y="18"
            width="34"
            height="34"
            rx="9"
            fill={d.accentColor}
            fillOpacity="0.35"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1"
          />
          <circle cx="29" cy="27" r="6" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="29" cy="43" r="6" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="44" cy="35" r="6" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="44" cy="24" r="2.2" fill="#fef08a" />
        </g>
      )}

      {d.style === 'iphone-dual' && (
        <g>
          <rect
            x="20"
            y="18"
            width="22"
            height="36"
            rx="11"
            fill={d.accentColor}
            fillOpacity="0.4"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="1"
          />
          <circle cx="31" cy="28" r="6.5" fill="#09090b" stroke="#e2e8f0" strokeWidth="1.2" />
          <circle cx="31" cy="43" r="6.5" fill="#09090b" stroke="#e2e8f0" strokeWidth="1.2" />
        </g>
      )}

      {d.style === 'iphone-single' && (
        <g>
          <circle cx="30" cy="28" r="8" fill="#09090b" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="30" cy="28" r="3" fill="#38bdf8" />
        </g>
      )}

      {(d.style === 'pixel-bar-pro' || d.style === 'pixel-bar') && (
        <g>
          <rect
            x="19"
            y="22"
            width="52"
            height="18"
            rx="9"
            fill="#18181b"
            stroke="#d4d4d8"
            strokeWidth="1.3"
          />
          <circle cx="29" cy="31" r="5" fill="#09090b" stroke="#52525b" strokeWidth="1" />
          <circle cx="42" cy="31" r="5" fill="#09090b" stroke="#52525b" strokeWidth="1" />
          <circle cx="65" cy="31" r="2.2" fill="#fef08a" />
        </g>
      )}

      {d.style === 'galaxy-ultra' && (
        <g>
          <circle cx="28" cy="25" r="5.5" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.2" />
          <circle cx="28" cy="39" r="5.5" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.2" />
          <circle cx="28" cy="53" r="5.5" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.2" />
          <rect x="10" y="35" width="3.5" height="65" rx="1.7" fill="#f59e0b" />
        </g>
      )}

      {![
        'iphone-pro',
        'iphone-dual',
        'iphone-single',
        'pixel-bar-pro',
        'pixel-bar',
        'galaxy-ultra'
      ].includes(d.style) && (
        <g>
          <rect
            x="21"
            y="19"
            width="22"
            height="32"
            rx="8"
            fill="#09090b"
            fillOpacity="0.45"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
          />
          <circle cx="32" cy="29" r="6" fill="#09090b" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="32" cy="42" r="5" fill="#09090b" stroke="#cbd5e1" strokeWidth="1" />
        </g>
      )}

      <text
        x="45"
        y="114"
        textAnchor="middle"
        fill="rgba(255,255,255,0.45)"
        fontSize="6"
        fontWeight="bold"
      >
        {String(device.maker || '').slice(0, 8).toUpperCase()}
      </text>

      <rect
        x="54"
        y="12"
        width="62"
        height="118"
        rx={rx}
        fill="#09090b"
        stroke="#cbd5e1"
        strokeWidth="1.2"
      />
      <rect
        x="57"
        y="15"
        width="56"
        height="112"
        rx={rx === '4' ? '2' : '9'}
        fill={`url(#screenGrad-${device.id})`}
      />
      <circle cx="98" cy="52" r="18" fill="rgba(255,255,255,0.07)" />
      <text
        x="85"
        y="48"
        textAnchor="middle"
        fill="rgba(255,255,255,0.85)"
        fontSize="11"
        fontWeight="800"
      >
        12:30
      </text>
      {d.style === 'senior-phone' ? (
        <g>
          <rect
            x="63"
            y="112"
            width="13"
            height="8"
            rx="2"
            fill="#10b981"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
          <rect
            x="78.5"
            y="112"
            width="13"
            height="8"
            rx="2"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
          <rect
            x="94"
            y="112"
            width="13"
            height="8"
            rx="2"
            fill="#3b82f6"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
        </g>
      ) : (
        <g>
          <rect x="66" y="108" width="10" height="10" rx="3" fill="rgba(255,255,255,0.2)" />
          <rect x="80" y="108" width="10" height="10" rx="3" fill="rgba(255,255,255,0.2)" />
          <rect x="94" y="108" width="10" height="10" rx="3" fill="rgba(255,255,255,0.2)" />
        </g>
      )}
      <circle cx="85" cy="20" r="2.8" fill="#000000" />
    </svg>
  );
}

export function CrossOsBenchmarkGrid({ device, compact = false }) {
  const grade = getBenchmarkGrade(device);
  const wle = device.threeDMarkWLE || 0;
  const stability = device.threeDMarkStability || 80;
  const sustained = device.threeDMarkSustained || Math.round(wle * (stability / 100));
  const gbS = device.geekbenchSingle || 0;
  const gbM = device.geekbenchMulti || 0;
  const antTotalMan = Math.round((device.antutuScore || 0) / 10000);
  const antGpuMan = Math.round((device.antutuGpuScore || 0) / 10000);

  return (
    <div className={`grid ${compact ? 'grid-cols-3 gap-1.5' : 'grid-cols-1 sm:grid-cols-3 gap-2'} text-xs`}>
      <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2 min-w-0">
        <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-slate-500">
          <span className="flex items-center gap-1 whitespace-nowrap">
            <Cpu className="w-3 h-3 text-indigo-600 shrink-0" />
            Geekbench 6
          </span>
          <span
            className={`${compact ? 'hidden sm:inline-block ' : ''}text-[9px] px-1 rounded bg-indigo-50 text-indigo-700 font-bold whitespace-nowrap shrink-0`}
          >
            OS共通CPU
          </span>
        </div>
        <div className="mt-0.5 font-extrabold text-slate-900 tabular-nums">
          S {gbS.toLocaleString()} <span className="text-slate-400 font-normal">/</span> M {gbM.toLocaleString()}
        </div>
        {!compact && (
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">
            {device.benchmarkEstimated ? '※同世代同格SoC推定値' : 'シングル(動作) / マルチ'}
          </div>
        )}
      </div>

      <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
          <span className="flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-600" />
            3DMark WLE
          </span>
          <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold ${grade.badgeClass}`}>
            {grade.grade}
          </span>
        </div>
        <div className="mt-0.5 font-extrabold text-slate-900 tabular-nums flex items-baseline gap-1.5">
          <span>{wle.toLocaleString()}</span>
          <span className={`text-[10px] font-bold ${stability >= 75 ? 'text-emerald-700' : stability < 63 ? 'text-rose-600' : 'text-amber-700'}`}>
            安定{stability}%
          </span>
        </div>
        {!compact && (
          <div className="text-[10px] text-slate-500 mt-0.5 truncate tabular-nums">
            連続負荷持続: {sustained.toLocaleString()}点
          </div>
        )}
      </div>

      <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
          <span className="flex items-center gap-1">
            <Gauge className="w-3 h-3 text-slate-600" />
            AnTuTu (参考)
          </span>
          <span className="text-[9px] text-slate-400 font-semibold">{device.os}</span>
        </div>
        <div className="mt-0.5 font-extrabold text-slate-900 tabular-nums">
          総合{antTotalMan}万 <span className="text-slate-400 font-normal">/</span>{' '}
          <span className="text-indigo-700">GPU{antGpuMan}万</span>
        </div>
        {!compact && (
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">
            {device.cpu}
          </div>
        )}
      </div>
    </div>
  );
}
