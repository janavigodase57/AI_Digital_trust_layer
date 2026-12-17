import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Binary, Search, CheckCircle } from 'lucide-react';

const STAGES = [
  'INITIALIZING TRUST ENGINE...',
  'SCANNING DIGITAL CONTENT...',
  'EXTRACTING SIGNALS...',
  'ANALYZING RISK PATTERNS...',
  'CALCULATING TRUST SCORE...',
  'GENERATING EXPLANATION...'
];

export default function LoadingScanner({ onComplete, duration = 1800 }) {
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stageIntervalTime = duration / STAGES.length;
    const stageTimer = setInterval(() => {
      setCurrentStageIdx((prev) => {
        if (prev < STAGES.length - 1) return prev + 1;
        return prev;
      });
    }, stageIntervalTime);

    const progressStep = 20; // update every 20ms
    const totalSteps = duration / progressStep;
    const increment = 100 / totalSteps;

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(progressTimer);
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 150);
          return 100;
        }
        return next;
      });
    }, progressStep);

    return () => {
      clearInterval(stageTimer);
      clearInterval(progressTimer);
    };
  }, [duration, onComplete]);

  return (
    <div
      style={{
        background: 'rgba(8, 12, 22, 0.95)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--accent-cyan)',
        borderRadius: '16px',
        padding: '36px 24px',
        boxShadow: '0 0 35px var(--accent-cyan-glow)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '280px'
      }}
    >
      {/* Laser Scanning Beam */}
      <div className="scan-laser" />

      {/* Center Radar / Shield Visualization */}
      <div style={{ position: 'relative', width: '90px', height: '90px', marginBottom: '20px' }}>
        {/* Outer rotating ring */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px dashed var(--accent-cyan)',
            animation: 'orbit-cw 6s linear infinite'
          }}
        />
        {/* Inner reverse rotating ring */}
        <div
          style={{
            position: 'absolute',
            inset: '12px',
            borderRadius: '50%',
            border: '2px dotted var(--accent-purple)',
            animation: 'orbit-ccw 4s linear infinite'
          }}
        />
        {/* Center icon */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Cpu size={32} color="var(--accent-cyan)" />
        </div>
      </div>

      {/* Progress Message */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--accent-cyan)',
          fontSize: '0.95rem',
          letterSpacing: '0.08em',
          fontWeight: 600,
          marginBottom: '16px',
          textShadow: '0 0 10px var(--accent-cyan-glow)'
        }}
      >
        {STAGES[currentStageIdx]}
      </div>

      {/* Progress Bar Container */}
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          height: '6px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '999px',
          overflow: 'hidden',
          marginBottom: '12px'
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))',
            boxShadow: '0 0 12px var(--accent-cyan)',
            transition: 'width 0.05s linear'
          }}
        />
      </div>

      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
        PROCESSING SECURITY HEURISTICS • {Math.round(progress)}%
      </div>
    </div>
  );
}
