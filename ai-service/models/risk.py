"""
Risk Prediction Module
Predicts overdue risk, workload overload, and stale task risks using heuristic rules.
"""

from datetime import datetime, timedelta
from typing import List, Dict, Optional


def predict_risk(tasks: List[Dict], total_open: int) -> dict:
    """
    Predict various risk categories for the user's task portfolio.
    
    Risk categories:
    - overdue_risk: Tasks past their due date
    - workload_risk: Too many open tasks
    - stale_risk: Tasks not updated recently
    - critical_risk: High-priority tasks near deadline
    """
    
    now = datetime.now()
    risks = []
    task_risks = []
    
    # Workload risk
    if total_open > 20:
        risks.append({
            "type": "workload_overload",
            "severity": "critical",
            "message": f"Extreme workload: {total_open} open tasks. Immediate reprioritization recommended.",
            "score": 0.95,
        })
    elif total_open > 15:
        risks.append({
            "type": "workload_overload",
            "severity": "warning",
            "message": f"High workload: {total_open} open tasks. Consider delegating or deferring lower priority items.",
            "score": 0.7,
        })
    elif total_open > 10:
        risks.append({
            "type": "workload_warning",
            "severity": "info",
            "message": f"Moderate workload: {total_open} open tasks. Stay on track with your priorities.",
            "score": 0.4,
        })
    
    for task in tasks:
        task_risk = {
            "task_id": task["id"],
            "title": task["title"],
            "risks": [],
        }
        
        # Overdue risk
        if task.get("due_date"):
            try:
                due = datetime.fromisoformat(task["due_date"].replace("Z", "+00:00"))
                if due.tzinfo:
                    due = due.replace(tzinfo=None)
                
                days_overdue = (now - due).days
                days_until = (due - now).days
                
                if days_overdue > 0 and task["status"] not in ["done", "dismissed"]:
                    severity = "critical" if days_overdue > 3 else "warning"
                    task_risk["risks"].append({
                        "type": "overdue",
                        "severity": severity,
                        "message": f"Task is {days_overdue} day(s) overdue",
                        "score": min(0.5 + days_overdue * 0.1, 1.0),
                    })
                elif 0 < days_until <= 1 and task["priority_score"] >= 0.6:
                    task_risk["risks"].append({
                        "type": "deadline_approaching",
                        "severity": "warning",
                        "message": f"High-priority task due {'today' if days_until == 0 else 'tomorrow'}",
                        "score": 0.8,
                    })
            except (ValueError, TypeError):
                pass
        
        # Stale task risk
        if task.get("updated_at"):
            try:
                updated = datetime.fromisoformat(task["updated_at"].replace("Z", "+00:00"))
                if updated.tzinfo:
                    updated = updated.replace(tzinfo=None)
                
                days_stale = (now - updated).days
                
                if days_stale > 7 and task["status"] not in ["done", "dismissed"]:
                    task_risk["risks"].append({
                        "type": "stale",
                        "severity": "info",
                        "message": f"Task hasn't been updated in {days_stale} days",
                        "score": min(0.3 + days_stale * 0.05, 0.8),
                    })
            except (ValueError, TypeError):
                pass
        
        # Critical task risk
        if task["priority_score"] >= 0.8 and task["status"] in ["open", "suggested"]:
            task_risk["risks"].append({
                "type": "critical_unstarted",
                "severity": "warning",
                "message": "Critical priority task has not been started",
                "score": 0.85,
            })
        
        if task_risk["risks"]:
            task_risks.append(task_risk)
    
    # Overall risk score
    all_scores = [r["score"] for r in risks]
    for tr in task_risks:
        all_scores.extend([r["score"] for r in tr["risks"]])
    
    overall_score = round(max(all_scores) if all_scores else 0, 2)
    
    return {
        "overall_risk_score": overall_score,
        "overall_risk_level": "critical" if overall_score >= 0.8 else "warning" if overall_score >= 0.5 else "low",
        "portfolio_risks": risks,
        "task_risks": task_risks,
        "total_risks_found": len(risks) + sum(len(tr["risks"]) for tr in task_risks),
    }
