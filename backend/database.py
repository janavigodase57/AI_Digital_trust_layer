from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def run_safe_migrations():
    """
    Safely adds new columns to existing SQLite tables without losing any data.
    """
    with engine.connect() as conn:
        # Check users columns
        result = conn.exec_driver_sql("PRAGMA table_info(users)")
        user_cols = [row[1] for row in result.fetchall()]
        
        if "email" not in user_cols:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN email VARCHAR(150)")
        if "password_hash" not in user_cols:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)")
        if "full_name" not in user_cols:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN full_name VARCHAR(150)")
            
        # Check verification_history columns
        result_vh = conn.exec_driver_sql("PRAGMA table_info(verification_history)")
        vh_cols = [row[1] for row in result_vh.fetchall()]
        if "user_id" not in vh_cols:
            conn.exec_driver_sql("ALTER TABLE verification_history ADD COLUMN user_id INTEGER")
            
        conn.commit()
