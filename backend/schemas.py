from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Input Schemas
class URLAnalysisRequest(BaseModel):
    url: str = Field(..., description="Target URL to inspect")

class EmailAnalysisRequest(BaseModel):
    sender_email: str = Field(..., description="Sender email address")
    subject: Optional[str] = Field(default="", description="Email subject line")
    body: Optional[str] = Field(default="", description="Email body content or message snippet")

# Output Schemas
class RiskFactor(BaseModel):
    factor: str
    impact: str  # High, Medium, Low
    score_contribution: int  # e.g., +20, +15
    explanation: str

class SecurityIndicator(BaseModel):
    name: str
    status: str  # safe, warning, danger
    details: str

class URLBreakdown(BaseModel):
    protocol: str
    domain: str
    subdomain: str
    path: str
    query_params: str
    tld: str

class EmailBreakdown(BaseModel):
    username: str
    domain: str
    is_free_provider: bool
    spf_status: str
    dkim_status: str
    dmarc_status: str
    domain_reputation: str

class ScreenshotBreakdown(BaseModel):
    extracted_text: str
    detected_phrases: List[str]
    has_qr_code: bool
    has_urgency: bool
    has_credential_request: bool

class AnalysisResponse(BaseModel):
    id: Optional[int] = None
    type: str
    input_value: str
    risk_score: int
    trust_score: int
    risk_level: str
    result: str
    evidence: List[RiskFactor]
    indicators: List[SecurityIndicator]
    recommendation: str
    breakdown: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None

class VerificationHistoryItem(BaseModel):
    id: int
    type: str
    input_value: str
    risk_score: int
    trust_score: int
    risk_level: str
    result: str
    reasons: List[RiskFactor]
    indicators: Optional[List[SecurityIndicator]] = None
    recommendation: str
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    total_verifications: int
    low_risk_count: int
    medium_risk_count: int
    high_risk_count: int
    low_risk_percentage: float
    medium_risk_percentage: float
    high_risk_percentage: float
    type_distribution: Dict[str, int]
    daily_activity: List[Dict[str, Any]]
    recent_verifications: List[VerificationHistoryItem]
    recent_alerts: List[Dict[str, Any]]

class SystemHealth(BaseModel):
    status: str
    backend_status: str
    database_status: str
    analysis_engine_status: str
    version: str
    timestamp: datetime

# Authentication Schemas
class UserSignupRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    email: str = Field(..., description="Valid email address")
    password: str = Field(..., description="Secure password")
    full_name: Optional[str] = Field(default="", description="Full display name")

class UserLoginRequest(BaseModel):
    username_or_email: str = Field(..., description="Username or email address")
    password: str = Field(..., description="Account password")

class UserProfileResponse(BaseModel):
    id: int
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    role: str
    created_at: datetime
    scan_count: int = 0
    high_risk_count: int = 0

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfileResponse

# Threat Alert Schemas
class ThreatAlertItem(BaseModel):
    id: int
    user_id: Optional[int] = None
    verification_id: Optional[int] = None
    title: str
    severity: str
    category: str
    risk_score: int
    reasons: List[Dict[str, Any]] = []
    recommended_action: str
    is_read: bool
    source: str
    created_at: datetime

    class Config:
        from_attributes = True

class ThreatAlertCreate(BaseModel):
    title: str
    severity: str = "High"
    category: str = "Phishing"
    risk_score: int = 70
    reasons: Optional[List[Dict[str, Any]]] = None
    recommended_action: str
    source: str = "manual_scan"

# Safe Preview Schemas
class SafePreviewRequest(BaseModel):
    url: str = Field(..., description="URL to preview securely")

class SafePreviewResponse(BaseModel):
    target_url: str
    protocol: str
    domain: str
    tld: str
    is_shortener: bool
    risk_score: int
    trust_score: int
    risk_level: str
    result: str
    is_blocked: bool
    warning_title: str
    warning_message: str
    evidence: List[RiskFactor]
    indicators: List[SecurityIndicator]
    recommendation: str
    disclaimer: str

# Email Integration Schemas
class EmailAccountResponse(BaseModel):
    id: int
    provider: str
    email_address: str
    status: str
    scopes: Optional[str] = None
    connected_at: datetime
    last_synced_at: datetime

class EmailScanItem(BaseModel):
    id: str
    sender: str
    subject: str
    date: str
    snippet: str
    risk_score: int
    trust_score: int
    risk_level: str
    result: str
    reasons: List[Dict[str, Any]]
    indicators: List[Dict[str, Any]]
    recommendation: str
    is_quarantined: bool = False
    quarantined_action: Optional[str] = None

class QuarantineActionRequest(BaseModel):
    message_id: str
    sender: str
    subject: str
    body_snippet: Optional[str] = ""
    risk_score: int
    risk_level: str
    reasons: Optional[List[Dict[str, Any]]] = None
    action: str = "quarantine"  # "quarantine" or "junk"

class QuarantinedItemResponse(BaseModel):
    id: int
    message_id: str
    sender: str
    subject: str
    body_snippet: Optional[str] = None
    risk_score: int
    risk_level: str
    reasons: List[Dict[str, Any]] = []
    quarantined_action: str
    status: str
    quarantined_at: datetime
