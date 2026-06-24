import unittest
import urllib.request
import urllib.error
import json

BASE_URL = 'http://localhost:8000'

class TestAIService(unittest.TestCase):
    
    def _send_post(self, endpoint, data):
        url = f"{BASE_URL}{endpoint}"
        req = urllib.request.Request(
            url,
            data=json.dumps(data).encode('utf-8'),
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        try:
            with urllib.request.urlopen(req) as response:
                return json.loads(response.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            self.fail(f"POST {endpoint} failed with HTTP status {e.code}: {e.read().decode('utf-8')}")
            
    def test_health(self):
        url = f"{BASE_URL}/health"
        req = urllib.request.Request(url, method='GET')
        with urllib.request.urlopen(req) as response:
            res = json.loads(response.read().decode('utf-8'))
            self.assertEqual(res["status"], "ok")
            
    def test_extract_task(self):
        payload = {
            "text": "Hey Mike, can you fix the authentication timeout on mobile app before Friday? It is extremely urgent and blocking the release."
        }
        res = self._send_post("/extract", payload)
        self.assertIn("title", res)
        self.assertEqual(res["urgency"], "high")
        self.assertTrue(res["confidence_score"] > 0.5)
        self.assertIsNotNone(res["due_date"])
        
    def test_prioritize(self):
        payload = {
            "title": "Fix Stripe webhook webhook handler",
            "description": "Failing webhook handler preventing payments",
            "source": "jira",
            "due_date": "2026-06-20",
            "has_manager_mention": True,
            "is_blocking": True
        }
        res = self._send_post("/prioritize", payload)
        self.assertIn("final_score", res)
        self.assertGreaterEqual(res["final_score"], 0.7)
        self.assertIn("urgency_score", res)
        
    def test_detect_duplicates(self):
        payload = {
            "tasks": [
                {"id": "1", "title": "Fix authentication timeout on mobile app", "description": "Users logged out after 5 mins"},
                {"id": "2", "title": "Implement authentication refresh logic", "description": "Fix mobile app session timeout bug"},
                {"id": "3", "title": "Write unit tests for checkout flow", "description": "Verify Stripe module code"}
            ]
        }
        res = self._send_post("/detect-duplicates", payload)
        self.assertIn("duplicates", res)
        self.assertGreaterEqual(res["count"], 1)
        # Verify similarity is detected between first two
        dup = res["duplicates"][0]
        self.assertTrue(dup["task_a"]["id"] in ["1", "2"])
        self.assertTrue(dup["task_b"]["id"] in ["1", "2"])
        
    def test_predict_risk(self):
        payload = {
            "tasks": [
                {
                    "id": "1",
                    "title": "Overdue Jira Ticket",
                    "status": "in_progress",
                    "priority_score": 0.85,
                    "due_date": "2026-06-01",  # Past date relative to June 17, 2026
                    "created_at": "2026-06-01T00:00:00Z",
                    "updated_at": "2026-06-01T00:00:00Z"
                }
            ],
            "total_open": 18
        }
        res = self._send_post("/predict-risk", payload)
        self.assertIn("overall_risk_score", res)
        self.assertEqual(res["overall_risk_level"], "critical")
        self.assertGreater(len(res["portfolio_risks"]), 0)
        self.assertGreater(len(res["task_risks"]), 0)
        
    def test_generate_brief(self):
        payload = {
            "tasks": [
                {"title": "Fix billing webhook 500 error", "status": "open", "priority_label": "critical", "due_date": "2026-06-18", "source": "jira"},
                {"title": "Prepare analytics chart slides", "status": "in_progress", "priority_label": "high", "due_date": "2026-06-20", "source": "slack"}
            ],
            "user_name": "John Doe"
        }
        res = self._send_post("/generate-brief", payload)
        self.assertIn("summary", res)
        self.assertTrue(len(res["summary"]) > 20)

if __name__ == '__main__':
    unittest.main()
