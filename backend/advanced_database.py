import os
import sqlite3
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from config import settings

# Separate SQLite database strictly for all new Advanced Security modules.
# NEVER writes to, alters, or overwrites the original trust_layer.db.
ADV_DB_PATH = os.path.join(settings.BASE_DIR, "advanced_security.db")
ADV_DATABASE_URL = f"sqlite:///{ADV_DB_PATH}"

adv_engine = create_engine(
    ADV_DATABASE_URL,
    connect_args={"check_same_thread": False}
)

AdvSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=adv_engine)
AdvBase = declarative_base()


def get_adv_db():
    """Yield a session connected exclusively to advanced_security.db."""
    db = AdvSessionLocal()
    try:
        yield db
    finally:
        db.close()


# Strict READ-ONLY engine pointing to the original trust_layer.db.
# Using sqlite3.connect(..., uri=True) with ?mode=ro ensures SQLite enforces read-only at the C-driver level.
_TRUST_DB_URI = Path(os.path.join(settings.BASE_DIR, "trust_layer.db")).resolve().as_uri() + "?mode=ro"


def _connect_readonly_trust():
    return sqlite3.connect(_TRUST_DB_URI, uri=True, check_same_thread=False)


readonly_trust_engine = create_engine(
    "sqlite://",
    creator=_connect_readonly_trust
)
ReadOnlyTrustSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=readonly_trust_engine
)


def get_readonly_trust_db():
    """Yield a strictly READ-ONLY session for inspecting original trust_layer.db records."""
    db = ReadOnlyTrustSessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_advanced_database():
    """Create tables only in advanced_security.db (never touches trust_layer.db)."""
    import advanced_models  # noqa: F401
    AdvBase.metadata.create_all(bind=adv_engine)
