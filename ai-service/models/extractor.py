"""
Task Extraction Module
Extracts actionable tasks from unstructured text (Slack messages, emails, etc.)
Uses rule-based patterns + keyword detection.
"""

import re
from datetime import datetime, timedelta
from typing import Optional


# Action verb patterns indicating tasks
ACTION_VERBS = [
    "update", "fix", "review", "deploy", "create", "implement", "write",
    "send", "prepare", "schedule", "complete", "submit", "check", "test",
    "debug", "refactor", "migrate", "configure", "set up", "install",
    "document", "merge", "approve", "verify", "analyze", "resolve",
]

# Urgency keywords
URGENCY_KEYWORDS = {
    "critical": ["critical", "emergency", "p0", "sev-1", "production down"],
    "high": ["urgent", "asap", "immediately", "blocker", "blocking", "high priority", "eod"],
    "medium": ["soon", "this week", "important", "please", "needed"],
    "low": ["when you get a chance", "low priority", "nice to have", "eventually"],
}

# Date patterns
DATE_PATTERNS = [
    (r"by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)", "weekday"),
    (r"before\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)", "weekday"),
    (r"by\s+(?:end of day|eod|end of the day)", "eod"),
    (r"by\s+(?:end of week|eow)", "eow"),
    (r"before\s+(\d{1,2}/\d{1,2}(?:/\d{2,4})?)", "date"),
    (r"by\s+(\d{1,2}/\d{1,2}(?:/\d{2,4})?)", "date"),
    (r"before\s+(tomorrow)", "tomorrow"),
    (r"by\s+(tomorrow)", "tomorrow"),
    (r"(today)", "today"),
    (r"(this friday|next monday|next week)", "relative"),
]

WEEKDAY_MAP = {
    "monday": 0, "tuesday": 1, "wednesday": 2, "thursday": 3,
    "friday": 4, "saturday": 5, "sunday": 6,
}


def extract_due_date(text: str) -> Optional[str]:
    """Extract due date from text using regex patterns."""
    text_lower = text.lower()
    
    for pattern, pattern_type in DATE_PATTERNS:
        match = re.search(pattern, text_lower)
        if match:
            if pattern_type == "today":
                return datetime.now().strftime("%Y-%m-%d")
            elif pattern_type == "tomorrow":
                return (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
            elif pattern_type == "eod":
                return datetime.now().strftime("%Y-%m-%d")
            elif pattern_type == "eow":
                today = datetime.now()
                days_ahead = 4 - today.weekday()  # Friday
                if days_ahead <= 0:
                    days_ahead += 7
                return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")
            elif pattern_type == "weekday":
                day_name = match.group(1).lower()
                if day_name in WEEKDAY_MAP:
                    today = datetime.now()
                    target = WEEKDAY_MAP[day_name]
                    days_ahead = target - today.weekday()
                    if days_ahead <= 0:
                        days_ahead += 7
                    return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")
            elif pattern_type == "relative":
                val = match.group(1).lower()
                if "friday" in val:
                    today = datetime.now()
                    days_ahead = 4 - today.weekday()
                    if days_ahead <= 0:
                        days_ahead += 7
                    return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")
                elif "next week" in val or "next monday" in val:
                    today = datetime.now()
                    days_ahead = 7 - today.weekday()
                    return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")
    
    return None


def extract_urgency(text: str) -> tuple:
    """Detect urgency level from text. Returns (level, confidence)."""
    text_lower = text.lower()
    
    for level in ["critical", "high", "medium", "low"]:
        for keyword in URGENCY_KEYWORDS[level]:
            if keyword in text_lower:
                confidence_map = {"critical": 0.95, "high": 0.85, "medium": 0.7, "low": 0.5}
                return level, confidence_map[level]
    
    return "medium", 0.5


def extract_task_title(text: str) -> str:
    """Extract the core task from text by finding action verbs and their objects."""
    text_clean = text.strip()
    
    # Try to find sentences with action verbs
    sentences = re.split(r'[.!?\n]', text_clean)
    
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        
        sentence_lower = sentence.lower()
        for verb in ACTION_VERBS:
            if verb in sentence_lower:
                # Clean up the sentence
                title = sentence.strip()
                # Remove common prefixes
                prefixes = ["can you ", "could you ", "please ", "hey, ", "hi, ",
                           "reminder: ", "fyi — ", "fyi - ", "@channel "]
                for prefix in prefixes:
                    if title.lower().startswith(prefix):
                        title = title[len(prefix):]
                
                # Capitalize first letter
                if title:
                    title = title[0].upper() + title[1:]
                
                # Truncate if too long
                if len(title) > 100:
                    title = title[:97] + "..."
                
                return title
    
    # Fallback: use the first meaningful sentence
    for sentence in sentences:
        sentence = sentence.strip()
        if len(sentence) > 10:
            title = sentence[:100] if len(sentence) > 100 else sentence
            return title[0].upper() + title[1:] if title else text[:80]
    
    return text[:80] if len(text) > 80 else text


def extract_assignee(text: str) -> Optional[str]:
    """Try to extract who is assigned from text."""
    # Look for @mentions
    mentions = re.findall(r'@(\w+)', text)
    if mentions:
        return mentions[0]
    
    # Look for "assign to X" patterns
    assign_match = re.search(r'assign(?:ed)?\s+to\s+(\w+)', text, re.IGNORECASE)
    if assign_match:
        return assign_match.group(1)
    
    return None


def calculate_confidence(text: str, has_action_verb: bool, has_date: bool, has_urgency: bool) -> float:
    """Calculate confidence that the text contains an actionable task."""
    score = 0.3  # Base score
    
    if has_action_verb:
        score += 0.3
    if has_date:
        score += 0.2
    if has_urgency:
        score += 0.1
    
    # Question marks reduce confidence (it's a question, not an assignment)
    if "?" in text and not any(v in text.lower() for v in ["can you", "could you", "would you"]):
        score -= 0.15
    
    # Direct requests increase confidence
    if any(phrase in text.lower() for phrase in ["can you", "could you", "please", "need you to"]):
        score += 0.1
    
    return min(max(round(score, 2), 0.1), 1.0)


def extract_tasks(text: str) -> dict:
    """Main extraction function. Takes raw text and returns extracted task details."""
    
    # Extract components
    title = extract_task_title(text)
    due_date = extract_due_date(text)
    urgency, urgency_confidence = extract_urgency(text)
    assignee = extract_assignee(text)
    
    # Check for action verbs
    text_lower = text.lower()
    has_action_verb = any(verb in text_lower for verb in ACTION_VERBS)
    has_date = due_date is not None
    has_urgency = urgency != "medium"
    
    confidence = calculate_confidence(text, has_action_verb, has_date, has_urgency)
    
    return {
        "title": title,
        "due_date": due_date,
        "assignee": assignee,
        "urgency": urgency,
        "confidence_score": confidence,
        "has_action_verb": has_action_verb,
        "extracted_keywords": [v for v in ACTION_VERBS if v in text_lower][:5],
    }
