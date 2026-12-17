import React from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Input Received', desc: 'Normalized and validated' },
  { id: 2, label: 'Content Parsed', desc: 'Decomposed to structural nodes' },
  { id: 3, label: 'Security Signals Extracted', desc: 'Patterns & heuristics scanned' },
  { id: 4, label: 'Risk Rules Applied', desc: 'Deterministic weights calculated' },
  { id: 5, label: 'Trust Score Calculated', desc: 'Risk vs trust quotient derived' },
  { id: 6, label: 'Recommendation Generated', desc: 'Actionable guidance synthesized' }
];

export default function AnalysisTimeline() {
  return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
          VERIFICATION PIPELINE AUDIT
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '12px',
          position: 'relative'
        }}
      >
        {STEPS.map((step, idx) => (
          <div
            key={step.id}
            style={{
              background: 'rgba(12, 16, 28, 0.75)',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              borderRadius: '10px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              position: 'relative',
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
              animation: `fadeInUp 0.3s ease forwards ${idx * 100}ms`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={15} color="var(--accent-cyan)" />
                <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                  STAGE {step.id}
                </span>
              </div>
            </div>

            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc' }}>
              {step.label}
            </div>

            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              {step.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
