from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from models.extractor import extract_tasks
from models.priority import score_priority
from models.duplicates import detect_duplicates
from models.risk import predict_risk
from models.summarizer import generate_brief

app = FastAPI(
    title="AWCC AI Service",
    description="AI/ML microservice for task extraction, priority scoring, duplicate detection, risk prediction, and summary generation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Request/Response Models ----------

class AnalyzeRequest(BaseModel):
    title: str
    description: Optional[str] = None

class ExtractRequest(BaseModel):
    text: str

class PrioritizeRequest(BaseModel):
    title: str
    description: Optional[str] = None
    source: str = "manual"
    due_date: Optional[str] = None
    age_days: Optional[int] = 0
    has_manager_mention: Optional[bool] = False
    is_blocking: Optional[bool] = False

class TaskItem(BaseModel):
    id: str
    title: str
    description: Optional[str] = None

class DuplicateRequest(BaseModel):
    tasks: List[TaskItem]

class RiskTaskItem(BaseModel):
    id: str
    title: str
    status: str
    priority_score: float
    due_date: Optional[str] = None
    created_at: str
    updated_at: str

class RiskRequest(BaseModel):
    tasks: List[RiskTaskItem]
    total_open: int

class BriefTaskItem(BaseModel):
    title: str
    status: str
    priority_label: str
    due_date: Optional[str] = None
    source: str

class BriefRequest(BaseModel):
    tasks: List[BriefTaskItem]
    user_name: str


# ---------- Endpoints ----------

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "AI Service is running", "version": "1.0.0"}


@app.post("/analyze")
def analyze_work_item(item: AnalyzeRequest):
    """Legacy analyze endpoint — combines extraction and priority scoring."""
    priority = score_priority(
        title=item.title,
        description=item.description,
        source="manual",
        due_date=None,
        has_manager_mention=False,
        is_blocking=False,
    )
    return {
        "confidence_score": 0.85,
        "urgency_score": priority["urgency_score"],
        "impact_score": priority["impact_score"],
        "extracted_entities": {"keywords": extract_keywords(item.title + " " + (item.description or ""))},
    }


@app.post("/extract")
def extract_endpoint(req: ExtractRequest):
    """Extract actionable tasks from unstructured text."""
    return extract_tasks(req.text)


@app.post("/prioritize")
def prioritize_endpoint(req: PrioritizeRequest):
    """Score task priority using weighted formula."""
    return score_priority(
        title=req.title,
        description=req.description,
        source=req.source,
        due_date=req.due_date,
        has_manager_mention=req.has_manager_mention,
        is_blocking=req.is_blocking,
        age_days=req.age_days,
    )


@app.post("/detect-duplicates")
def detect_duplicates_endpoint(req: DuplicateRequest):
    """Detect duplicate tasks using text similarity."""
    tasks_data = [{"id": t.id, "title": t.title, "description": t.description} for t in req.tasks]
    return detect_duplicates(tasks_data)


@app.post("/predict-risk")
def predict_risk_endpoint(req: RiskRequest):
    """Predict task and workload risks."""
    tasks_data = [t.model_dump() for t in req.tasks]
    return predict_risk(tasks_data, req.total_open)


@app.post("/generate-brief")
def generate_brief_endpoint(req: BriefRequest):
    """Generate AI daily brief summary."""
    tasks_data = [t.model_dump() for t in req.tasks]
    return generate_brief(tasks_data, req.user_name)


# ---------- Helpers ----------

def extract_keywords(text: str) -> list:
    """Simple keyword extraction for backward compatibility."""
    urgency_keywords = ["urgent", "asap", "critical", "blocker", "important", "immediately", "priority"]
    action_keywords = ["fix", "update", "review", "deploy", "migrate", "refactor", "implement", "test", "debug"]
    
    text_lower = text.lower()
    found = []
    for kw in urgency_keywords + action_keywords:
        if kw in text_lower:
            found.append(kw)
    return found[:5]
