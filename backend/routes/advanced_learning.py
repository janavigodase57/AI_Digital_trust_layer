import json
from typing import Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from advanced_database import get_adv_db
from advanced_models import LearningProgress
from models import User
from routes.auth_deps import get_optional_user
from services.learning_service import get_questions_for_difficulty, grade_quiz_submission
from services.audit_logger import write_audit_log

router = APIRouter(prefix="/api/advanced/learning", tags=["Advanced - Cyber Awareness Center"])


class QuizSubmissionRequest(BaseModel):
    difficulty: str = Field(default="All", description="Beginner, Intermediate, Advanced, or All")
    answers: Dict[str, str] = Field(default_factory=dict)
    guest_session: Optional[str] = Field(default="guest_learner")


@router.get("/questions")
def get_quiz_questions(difficulty: str = Query("All", description="Beginner, Intermediate, Advanced, or All")):
    questions = get_questions_for_difficulty(difficulty)
    return {
        "difficulty": difficulty,
        "count": len(questions),
        "questions": questions
    }


@router.post("/submit")
def submit_quiz(
    payload: QuizSubmissionRequest,
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if not payload.answers:
        raise HTTPException(status_code=400, detail="Please answer at least one challenge before submitting.")

    graded = grade_quiz_submission(payload.answers, payload.difficulty)
    learner_key = f"user:{user.username}" if user else f"guest:{(payload.guest_session or 'guest_learner')[:40]}"

    progress = LearningProgress(
        learner_key=learner_key,
        difficulty=payload.difficulty,
        category="Mixed (URL, Email, Screenshot)",
        total_questions=graded["total_questions"],
        correct_answers=graded["correct_answers"],
        score_percentage=graded["score_percentage"],
        details_json=json.dumps([{"id": r["id"], "ok": r["is_correct"]} for r in graded["results"]])
    )
    adv_db.add(progress)
    adv_db.commit()
    adv_db.refresh(progress)

    write_audit_log(
        actor=user.username if user else learner_key,
        event_type="LEARNING_QUIZ_COMPLETED",
        module="Cyber Awareness Learning Center",
        status="SUCCESS",
        summary=f"Completed {payload.difficulty} quiz with score {graded['correct_answers']}/{graded['total_questions']} ({graded['score_percentage']}%).",
        metadata={"difficulty": payload.difficulty, "score_pct": graded["score_percentage"]},
        db=adv_db
    )

    return {
        "attempt_id": progress.id,
        "learner": user.username if user else "Guest Learner",
        **graded
    }


@router.get("/progress")
def get_learning_progress(
    guest_session: str = Query("guest_learner"),
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    learner_key = f"user:{user.username}" if user else f"guest:{guest_session[:40]}"
    attempts = (
        adv_db.query(LearningProgress)
        .filter(LearningProgress.learner_key == learner_key)
        .order_by(LearningProgress.completed_at.desc())
        .limit(20)
        .all()
    )

    total_attempts = len(attempts)
    avg_score = round(sum(a.score_percentage for a in attempts) / total_attempts, 1) if total_attempts > 0 else 0
    best_score = max((a.score_percentage for a in attempts), default=0)

    by_difficulty = {}
    for diff in ["Beginner", "Intermediate", "Advanced", "All"]:
        sub = [a.score_percentage for a in attempts if a.difficulty.lower() == diff.lower()]
        by_difficulty[diff] = {
            "attempts": len(sub),
            "best_score": max(sub, default=0)
        }

    return {
        "learner": user.username if user else "Guest Learner",
        "storage": "Isolated advanced_security.db (Original user records untouched)",
        "total_attempts": total_attempts,
        "average_score": avg_score,
        "best_score": best_score,
        "by_difficulty": by_difficulty,
        "recent_attempts": [
            {
                "id": a.id,
                "difficulty": a.difficulty,
                "correct_answers": a.correct_answers,
                "total_questions": a.total_questions,
                "score_percentage": a.score_percentage,
                "completed_at": a.completed_at
            }
            for a in attempts
        ]
    }
