import os
import requests
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv


load_dotenv()

app = FastAPI()

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class JobData(BaseModel):
    description: str

@app.get("/")
def read_root():
    return {"message": "AI resume builder is running! and we did it"}

@app.post("/analyze")
def analyze_job(data: JobData):
    if not data.description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")
    
   
    api_key = os.getenv("GEMINI_API_KEY")
    
    if not api_key:
        api_key = "AQ.Ab8RN6Ji1Kfx5hBlpcxblJ3EK06Piuv5Ycl0gjqysAHg6Ib8Eg"
           

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"

    # Strictly instruct the AI model
    prompt_text = (
        f"You are an expert technical recruiter and ATS optimization engine. "
        f"Analyze this job description. Extract the top technical skills required and provide strategic keywords "
        f"that a candidate must include in their resume to pass automated screening. Return the result in a clean, "
        f"professional summary format with bullet points.\n\nJob Description:\n{data.description}"
    )
    
   # The prompt for AI model as it is Expert Technical Recruiter and ATS Optimization Engine
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt_text}
                ]
            }
        ]
    }
    
    try:
        response = requests.post(url, json=payload, headers={"Content-Type": "application/json"})
        response_data = response.json()
        
        if response.status_code != 200:
            error_msg = response_data.get("error", {}).get("message", "API Error")
            raise HTTPException(status_code=response.status_code, detail=error_msg)
            
      
        ai_analysis = response_data['candidates'][0]['content']['parts'][0]['text']
        
        return {
            "status": "Success",
            "analysis": ai_analysis
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))