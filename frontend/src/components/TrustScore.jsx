import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function TrustScore({ score = 100, riskLevel = 'Low Risk', size = 220 }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = Math.max(0, Math.min(100, score));
    const duration = 1200; // ms
    const stepTime = 20;
    const totalSteps = duration / stepTime;
    const increment = (end - start) / totalSteps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedScore(end);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  // Color config based on riskLevel
  const isHigh = riskLevel.toLowerCase().includes('high');
  const isMedium = riskLevel.toLowerCase().includes('medium');

  const strokeColor = isHigh ? '#ef4444' : isMedium ? '#f59e0b' : '#00f0ff';
  const glowColor = isHigh ? 'rgba(239, 68, 68, 0.45)' : isMedium ? 'rgba(245, 158, 11, 0.45)' : 'rgba(0, 240, 255, 0.45)';
  const labelText = isHigh ? 'HIGH RISK' : isMedium ? 'MEDIUM RISK' : 'SAFE / LOW RISK';
  const Icon = isHigh ? ShieldAlert : isMedium ? AlertTriangle : ShieldCheck;

  // SVG parameters
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Animated Glowing Progress Stroke */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.4s ease',
              filter: `drop-shadow(0 0 10px ${glowColor})`
            }}
          />
        </svg>

        {/* Center Content */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none'
          }}
        >
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            TRUST SCORE
          </div>
          <div
            style={{
              fontSize: size > 180 ? '3.2rem' : '2.2rem',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              color: strokeColor,
              textShadow: `0 0 18px ${glowColor}`,
              lineHeight: 1.1,
              marginTop: '4px'
            }}
          >
            {animatedScore}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}> / 100</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '6px',
              padding: '4px 10px',
              borderRadius: '20px',
              background: isHigh ? 'rgba(239, 68, 68, 0.15)' : isMedium ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0, 240, 255, 0.12)',
              border: `1px solid ${strokeColor}44`,
              color: strokeColor,
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700
            }}
          >
            <Icon size={13} />
            <span>{labelText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
