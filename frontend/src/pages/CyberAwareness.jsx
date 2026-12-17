import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  Award,
  Link2,
  Mail,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { getLearningQuestions, submitLearningQuiz, getLearningProgress } from '../services/api';

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced', 'All'];

function getGuestSessionId() {
  let id = localStorage.getItem('trust_layer_learner_id');
  if (!id) {
    id = 'learner_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('trust_layer_learner_id', id);
  }
  return id;
}

export default function CyberAwareness({ onShowToast }) {
  const [difficulty, setDifficulty] = useState('Beginner');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const guestId = getGuestSessionId();

  const loadModuleData = async (diff) => {
    setLoading(true);
    setQuizResult(null);
    setAnswers({});
    try {
      const [qRes, pRes] = await Promise.all([
        getLearningQuestions(diff),
        getLearningProgress(guestId)
      ]);
      setQuestions(qRes.questions || []);
      setProgress(pRes);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Learning Center Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModuleData(difficulty);
  }, [difficulty]);

  const handleSelectOption = (questionId, optionId) => {
    if (quizResult) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount === 0) {
      onShowToast?.({ type: 'warning', title: 'No Answers Selected', message: 'Select an answer for the challenges before grading.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitLearningQuiz(difficulty, answers, guestId);
      setQuizResult(res);
      const updatedProg = await getLearningProgress(guestId);
      setProgress(updatedProg);
      onShowToast?.({
        type: res.score_percentage >= 60 ? 'success' : 'warning',
        title: 'Quiz Graded',
        message: `Scored ${res.correct_answers}/${res.total_questions} (${res.score_percentage}%)`
      });
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Submission Error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const getChallengeIcon = (type) => {
    if (type === 'url_spot') return <Link2 size={16} color="var(--accent-cyan)" />;
    if (type === 'email_phish') return <Mail size={16} color="var(--accent-purple)" />;
    return <ImageIcon size={16} color="#38bdf8" />;
  };

  const getChallengeLabel = (type) => {
    if (type === 'url_spot') return 'URL IDENTIFICATION';
    if (type === 'email_phish') return 'PHISHING EMAIL CHALLENGE';
    return 'SCREENSHOT AWARENESS';
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1080px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
              ADVANCED SECURITY MODULE 01
            </div>
            <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <GraduationCap size={30} color="var(--accent-cyan)" />
              <span>Cyber Awareness Learning Center</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
              Interactive phishing defense training across deceptive URLs, social-engineering emails, and visual UI screenshots.
            </p>
          </div>

          <button
            onClick={() => loadModuleData(difficulty)}
            className="cyber-btn-secondary"
            style={{ padding: '8px 14px', fontSize: '0.84rem' }}
          >
            <RefreshCw size={14} />
            <span>Reset Quiz</span>
          </button>
        </div>

        {/* Learning Progress Banner */}
        {progress && (
          <div className="grid-4" style={{ marginBottom: '24px' }}>
            <div className="cyber-card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>LEARNER PROFILE</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginTop: '6px' }}>{progress.learner}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', marginTop: '4px' }}>Isolated Progress Store</div>
            </div>
            <div className="cyber-card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>QUIZZES COMPLETED</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent-cyan)', marginTop: '4px' }}>
                {progress.total_attempts}
              </div>
            </div>
            <div className="cyber-card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>AVERAGE ACCURACY</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent-purple)', marginTop: '4px' }}>
                {progress.average_score}%
              </div>
            </div>
            <div className="cyber-card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>BEST SCORE</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--safe-green)', marginTop: '4px' }}>
                {progress.best_score}%
              </div>
            </div>
          </div>
        )}

        {/* Difficulty Selector */}
        <div className="cyber-card" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>DIFFICULTY TIER:</span>
            {DIFFICULTIES.map((tier) => (
              <button
                key={tier}
                onClick={() => setDifficulty(tier)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: difficulty === tier ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                  background: difficulty === tier ? 'rgba(0, 240, 255, 0.16)' : 'rgba(255,255,255,0.03)',
                  color: difficulty === tier ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                {tier}
              </button>
            ))}
          </div>
          <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            {Object.keys(answers).length} / {questions.length} Answered
          </div>
        </div>

        {/* Graded Summary Banner */}
        {quizResult && (
          <div
            className="cyber-card"
            style={{
              marginBottom: '24px',
              border: `1.5px solid ${quizResult.score_percentage >= 60 ? 'var(--safe-green)' : 'var(--warning-amber)'}`,
              background: 'rgba(12, 20, 35, 0.92)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Award size={36} color={quizResult.score_percentage >= 60 ? 'var(--safe-green)' : 'var(--warning-amber)'} />
                <div>
                  <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    ASSESSMENT RESULT • {quizResult.difficulty.toUpperCase()}
                  </div>
                  <h2 style={{ fontSize: '1.5rem', color: '#f8fafc', margin: '2px 0' }}>
                    {quizResult.correct_answers} / {quizResult.total_questions} Correct ({quizResult.score_percentage}%)
                  </h2>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Rank Earned: <strong style={{ color: '#f8fafc' }}>{quizResult.mastery_badge}</strong>
                  </div>
                </div>
              </div>
              <button
                onClick={() => loadModuleData(difficulty)}
                className="cyber-btn-primary"
                style={{ padding: '10px 20px', fontSize: '0.86rem' }}
              >
                <RefreshCw size={15} />
                <span>Retake Challenge</span>
              </button>
            </div>
          </div>
        )}

        {/* Challenges List */}
        {loading ? (
          <div className="cyber-card" style={{ padding: '48px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px' }} />
            <div>LOADING CYBER AWARENESS CHALLENGES...</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {questions.map((q, idx) => {
              const gradedItem = quizResult?.results?.find((r) => r.id === q.id);
              const selectedOpt = answers[q.id];

              return (
                <div key={q.id} className="cyber-card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {getChallengeIcon(q.challenge_type)}
                      <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                        CHALLENGE #{idx + 1} • {getChallengeLabel(q.challenge_type)}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontFamily: 'var(--font-mono)',
                        padding: '3px 10px',
                        borderRadius: '14px',
                        background: 'rgba(168, 85, 247, 0.14)',
                        border: '1px solid rgba(168, 85, 247, 0.35)',
                        color: 'var(--accent-purple)'
                      }}
                    >
                      {q.difficulty}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '8px' }}>{q.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '14px' }}>{q.prompt}</p>

                  {/* Simulated Artifact Card for Email, URL, or Visual Screenshot */}
                  {q.artifact && (
                    <div
                      style={{
                        background: 'rgba(6, 10, 18, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '10px',
                        padding: '14px 16px',
                        marginBottom: '16px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.82rem'
                      }}
                    >
                      {q.artifact.url && (
                        <div style={{ color: '#fbbf24', wordBreak: 'break-all' }}>Target URL: {q.artifact.url}</div>
                      )}
                      {q.artifact.sender && (
                        <>
                          <div style={{ color: 'var(--text-muted)' }}>From: <span style={{ color: '#f8fafc' }}>{q.artifact.sender}</span></div>
                          <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Subject: <span style={{ color: '#fca5a5' }}>{q.artifact.subject}</span></div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: '8px', fontFamily: 'var(--font-sans)' }}>{q.artifact.snippet}</div>
                        </>
                      )}
                      {q.artifact.header && (
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px', marginBottom: '8px' }}>
                            <span style={{ color: '#f87171', fontWeight: 700 }}>{q.artifact.header}</span>
                            <span style={{ fontSize: '0.7rem', color: '#fbbf24' }}>[{q.artifact.badge}]</span>
                          </div>
                          <div style={{ color: '#38bdf8', fontSize: '0.78rem', wordBreak: 'break-all', marginBottom: '6px' }}>
                            Address Bar: {q.artifact.url_bar}
                          </div>
                          <div style={{ color: '#e2e8f0', fontFamily: 'var(--font-sans)', fontSize: '0.86rem' }}>
                            {q.artifact.body}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Options */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {q.options.map((opt) => {
                      const isSelected = selectedOpt === opt.id;
                      const isCorrectOpt = gradedItem && gradedItem.correct_option === opt.id;
                      const isWrongSelected = gradedItem && isSelected && !gradedItem.is_correct;

                      let borderColor = isSelected ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)';
                      let bg = isSelected ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255,255,255,0.02)';
                      if (isCorrectOpt) {
                        borderColor = 'var(--safe-green)';
                        bg = 'rgba(16, 185, 129, 0.12)';
                      } else if (isWrongSelected) {
                        borderColor = 'var(--danger-crimson)';
                        bg = 'rgba(239, 68, 68, 0.12)';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(q.id, opt.id)}
                          disabled={!!quizResult}
                          style={{
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: '10px',
                            border: `1px solid ${borderColor}`,
                            background: bg,
                            color: '#f8fafc',
                            cursor: quizResult ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                              <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', marginRight: '8px' }}>
                                {opt.id.toUpperCase()}.
                              </span>
                              {opt.text}
                            </div>
                            {quizResult && opt.meta && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                                {opt.meta}
                              </div>
                            )}
                          </div>
                          {isCorrectOpt && <CheckCircle2 size={18} color="var(--safe-green)" style={{ flexShrink: 0 }} />}
                          {isWrongSelected && <XCircle size={18} color="var(--danger-crimson)" style={{ flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {gradedItem && (
                    <div
                      style={{
                        marginTop: '14px',
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: gradedItem.is_correct ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
                        border: `1px solid ${gradedItem.is_correct ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                        fontSize: '0.84rem',
                        color: 'var(--text-primary)',
                        lineHeight: 1.5
                      }}
                    >
                      <strong style={{ color: gradedItem.is_correct ? 'var(--safe-green)' : 'var(--warning-amber)' }}>
                        {gradedItem.is_correct ? 'Correct Defense:' : 'Security Takeaway:'}
                      </strong>{' '}
                      {gradedItem.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            {!quizResult && questions.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="cyber-btn-primary"
                  style={{ padding: '12px 28px', fontSize: '0.95rem' }}
                >
                  <ShieldCheck size={17} />
                  <span>{submitting ? 'Grading Challenges...' : 'Submit & Grade Assessment'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
