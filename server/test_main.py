from fastapi.testclient import TestClient
from unittest.mock import patch
from main import app

client = TestClient(app)

# Test 1: Root route
def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "AI resume builder is running! and we did it"}

# Test 2: Validation for empty description
def test_analyze_empty_job_description():
    response = client.post("/analyze", json={"description": ""})
    assert response.status_code == 400
    assert response.json()["detail"] == "Job description cannot be empty."

# Test 3: Successful analysis (Mocking external Gemini API call)
@patch("main.requests.post")
def test_analyze_job_success(mock_post):
    # Mocking Gemini's response payload
    mock_post.return_value.status_code = 200
    mock_post.return_value.json.return_value = {
        "candidates": [
            {
                "content": {
                    "parts": [{"text": "Extracted Skills: Python, SQL, React"}]
                }
            }
        ]
    }

    payload = {"description": "Looking for a Python and React developer with SQL knowledge."}
    response = client.post("/analyze", json=payload)

    assert response.status_code == 200
    assert response.json()["status"] == "Success"
    assert "Extracted Skills: Python, SQL, React" in response.json()["analysis"]