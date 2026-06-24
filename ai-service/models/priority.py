"""
Priority Scoring Module
Scores task priority using a weighted formula based on:
- Urgency keywords
- Deadline proximity
- Source importance
- Dependency impact
- Task age
"""

from datetime import datetime, timedelta
from typing import Optional
import re


# Source importance weights
SOURCE_WEIGHTS = {
    "jira": 0.8,
    "github": 0.7,
    "slack": 0.6,
    "teams": 0.6,
    "gmail": 0.5,
    "outlook": 0.5,
    "calendar": 0.4,
    "manual": 0.5,
}

# Urgency keywords and their scores
URGENCY_MAP = {
    1.0: ["critical", "emergency", "p0", "production down", "sev-1", "showstopper"],
    0.85: ["urgent", "asap", "blocker", "blocking", "immediately", "high priority"],
    0.7: ["important", "needed", "soon", "eod", "end of day"],
    0.5: ["please", "when possible", "this week"],
    0.25: ["low priority", "nice to have", "eventually", "backlog"],
}


def calculate_urgency_score(title: str, description: Optional[str] = None) -> float:
    """Calculate urgency score from keywords in title and description."""
    text = (title + " " + (description or "")).lower()
    
    for score, keywords in sorted(URGENCY_MAP.items(), reverse=True):
        for keyword in keywords:
            if keyword in text:
                return score
    
    return 0.5  # Default medium urgency


def calculate_deadline_weight(due_date: Optional[str]) -> float:
    """Calculate weight based on deadline proximity."""
    if not due_date:
        return 0.3  # No deadline = moderate weight
    
    try:
        due = datetime.fromisoformat(due_date.replace("Z", "+00:00"))
        now = datetime.now(due.tzinfo) if due.tzinfo else datetime.now()
        days_until = (due - now).days
        
        if days_until < 0:
            return 1.0  # Overdue
        elif days_until == 0:
            return 0.95  # Due today
        elif days_until == 1:
            return 0.85  # Due tomorrow
        elif days_until <= 3:
            return 0.7   # Due in 2-3 days
        elif days_until <= 7:
            return 0.5   # Due this week
        elif days_until <= 14:
            return 0.3   # Due in 2 weeks
        else:
            return 0.15  # Due later
    except (ValueError, TypeError):
        return 0.3


def calculate_source_weight(source: str) -> float:
    """Get importance weight for the task source."""
    return SOURCE_WEIGHTS.get(source, 0.5)


def calculate_dependency_weight(is_blocking: Optional[bool] = False) -> float:
    """Calculate weight based on dependency impact."""
    if is_blocking:
        return 0.9
    return 0.3


def calculate_age_weight(age_days: Optional[int] = 0) -> float:
    """Older unresolved tasks get higher priority (linear decay)."""
    if not age_days or age_days <= 0:
        return 0.1
    
    # Cap at 30 days
    age = min(age_days, 30)
    return round(0.1 + (age / 30) * 0.7, 2)


def calculate_manager_weight(has_manager_mention: Optional[bool] = False) -> float:
    """Tasks from/mentioning managers get priority boost."""
    return 0.9 if has_manager_mention else 0.3


def score_priority(
    title: str,
    description: Optional[str] = None,
    source: str = "manual",
    due_date: Optional[str] = None,
    has_manager_mention: Optional[bool] = False,
    is_blocking: Optional[bool] = False,
    age_days: Optional[int] = 0,
) -> dict:
    """
    Main priority scoring function.
    
    Formula:
    final_score = (urgency × 0.30) + (deadline × 0.25) + (source × 0.15) 
                  + (dependency × 0.15) + (age × 0.10) + (manager × 0.05)
    """
    
    urgency = calculate_urgency_score(title, description)
    deadline = calculate_deadline_weight(due_date)
    source_w = calculate_source_weight(source)
    dependency = calculate_dependency_weight(is_blocking)
    age = calculate_age_weight(age_days)
    manager = calculate_manager_weight(has_manager_mention)
    
    final_score = (
        urgency * 0.30 +
        deadline * 0.25 +
        source_w * 0.15 +
        dependency * 0.15 +
        age * 0.10 +
        manager * 0.05
    )
    
    final_score = round(min(max(final_score, 0), 1), 3)
    
    # Determine priority label
    if final_score >= 0.8:
        label = "critical"
    elif final_score >= 0.6:
        label = "high"
    elif final_score >= 0.35:
        label = "medium"
    else:
        label = "low"
    
    return {
        "urgency_score": round(urgency, 3),
        "impact_score": round(source_w, 3),
        "dependency_score": round(dependency, 3),
        "deadline_weight": round(deadline, 3),
        "age_weight": round(age, 3),
        "manager_weight": round(manager, 3),
        "final_score": final_score,
        "priority_label": label,
    }
