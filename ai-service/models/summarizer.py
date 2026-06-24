"""
Daily Brief / Summary Generation Module
Generates AI-powered daily work briefs using template-based generation.
"""

from datetime import datetime
from typing import List, Dict


def generate_brief(tasks: List[Dict], user_name: str) -> dict:
    """
    Generate a personalized daily brief summary.
    
    Args:
        tasks: List of top priority tasks with title, status, priority_label, due_date, source
        user_name: User's display name
    
    Returns:
        Dict with summary text and structured data
    """
    now = datetime.now()
    hour = now.hour
    
    # Time-based greeting
    if hour < 12:
        greeting = f"Good morning, {user_name}"
        time_context = "this morning"
    elif hour < 17:
        greeting = f"Good afternoon, {user_name}"
        time_context = "this afternoon"
    else:
        greeting = f"Good evening, {user_name}"
        time_context = "this evening"
    
    # Analyze tasks
    total = len(tasks)
    critical_tasks = [t for t in tasks if t.get("priority_label") == "critical"]
    high_tasks = [t for t in tasks if t.get("priority_label") == "high"]
    
    # Count overdue
    overdue_tasks = []
    for t in tasks:
        if t.get("due_date"):
            try:
                due = datetime.fromisoformat(t["due_date"].replace("Z", "+00:00"))
                if due.replace(tzinfo=None) < now:
                    overdue_tasks.append(t)
            except (ValueError, TypeError):
                pass
    
    # Count by source
    sources = {}
    for t in tasks:
        src = t.get("source", "unknown")
        sources[src] = sources.get(src, 0) + 1
    
    # Build summary paragraphs
    parts = []
    
    if total == 0:
        parts.append(f"You have a clear slate {time_context}! No priority tasks pending. "
                     "Great time to work on strategic items or connect more integrations.")
    else:
        parts.append(f"You have {total} priority task{'s' if total != 1 else ''} to focus on {time_context}.")
        
        if critical_tasks:
            critical_titles = [t["title"][:50] for t in critical_tasks[:2]]
            parts.append(f"🔴 {len(critical_tasks)} critical: {', '.join(critical_titles)}.")
        
        if high_tasks:
            parts.append(f"🟠 {len(high_tasks)} high-priority task{'s' if len(high_tasks) != 1 else ''} need{'s' if len(high_tasks) == 1 else ''} attention.")
        
        if overdue_tasks:
            parts.append(f"⚠️ {len(overdue_tasks)} task{'s are' if len(overdue_tasks) != 1 else ' is'} overdue. Address {'them' if len(overdue_tasks) != 1 else 'it'} first.")
        
        if sources:
            source_summary = ", ".join([f"{count} from {src}" for src, count in sorted(sources.items(), key=lambda x: x[1], reverse=True)[:3]])
            parts.append(f"Sources: {source_summary}.")
    
    # Recommendations
    recommendations = []
    if critical_tasks:
        recommendations.append(f"Start with: \"{critical_tasks[0]['title'][:60]}\"")
    elif high_tasks:
        recommendations.append(f"Start with: \"{high_tasks[0]['title'][:60]}\"")
    elif tasks:
        recommendations.append(f"Start with: \"{tasks[0]['title'][:60]}\"")
    
    if overdue_tasks:
        recommendations.append("Clear overdue items before taking on new work")
    
    if len(tasks) > 8:
        recommendations.append("Consider delegating or deferring low-priority items")
    
    summary = " ".join(parts)
    
    return {
        "greeting": greeting,
        "summary": summary,
        "recommendations": recommendations,
        "stats": {
            "total_priority": total,
            "critical_count": len(critical_tasks),
            "high_count": len(high_tasks),
            "overdue_count": len(overdue_tasks),
            "sources": sources,
        },
    }
