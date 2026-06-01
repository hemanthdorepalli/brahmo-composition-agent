from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client
from dotenv import load_dotenv
import os

from models.candidate import CandidateNode
from composition.token_counter import count_tokens, count_three_sources
from composition.block_assembler import assign_blocks
from composition.compressor import assign_initial_compression
from composition.budget_fitter import fit_to_budget
from composition.context_builder import build_context_string
from groq import Groq

load_dotenv()

app = FastAPI()

# CORS — allow React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)


class ComposeRequest(BaseModel):
    user_id: str
    patient_id: str
    token_budget: int = 4000


@app.get("/")
def root():
    return {"status": "Brahmo Composition Agent running"}


@app.get("/users")
def get_users():
    result = supabase.table("users").select("*").execute()
    return result.data


@app.get("/patients")
def get_patients():
    result = supabase.table("patients").select("*").execute()
    return result.data


@app.post("/compose")
def compose(request: ComposeRequest):
    # 1. Fetch user
    user_result = supabase.table("users").select("*").eq("id", request.user_id).execute()
    if not user_result.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_result.data[0]

    # 2. Fetch patient
    patient_result = supabase.table("patients").select("*").eq("id", request.patient_id).execute()
    if not patient_result.data:
        raise HTTPException(status_code=404, detail="Patient not found")
    patient = patient_result.data[0]

    # 3. Fetch nodes — dynamic patient filtering
    nodes_result = supabase.table("candidate_nodes").select("*").execute()
    all_nodes = [CandidateNode(**n) for n in nodes_result.data]

    # Keep node if:
    # 1. patient_id is None (general hospital rule) OR
    # 2. patient_id matches current patient
    nodes = [
        n for n in all_nodes
        if n.patient_id is None or n.patient_id == request.patient_id
    ]

    # 4. Assign initial compression based on distance
    nodes = assign_initial_compression(nodes)

    # 5. Assign blocks
    nodes = assign_blocks(nodes)

    # 6. Build initial context string
    context_result = build_context_string(
        nodes=nodes,
        user_name=user["name"],
        user_role=user["role"],
        org_name="Supra Multi-Specialty Hospital",
        patient_name=patient["name"]
    )

    # 7. Count system prompt tokens
    system_prompt_tokens = count_tokens(context_result["system_prompt"])

    # 8. Fit to budget — iterative compression loop
    budget_result = fit_to_budget(
        nodes=nodes,
        system_prompt_tokens=system_prompt_tokens,
        token_budget=request.token_budget,
        user_reserve=200
    )

    # 9. Rebuild context string after compression
    final_context = build_context_string(
        nodes=nodes,
        user_name=user["name"],
        user_role=user["role"],
        org_name="Supra Multi-Specialty Hospital",
        patient_name=patient["name"]
    )

    # 10. Final token count
    token_summary = count_three_sources(
        system_prompt=final_context["system_prompt"],
        context_string=final_context["context_string"],
        user_message_estimate=200
    )

    return {
        "user": user,
        "patient": patient,
        "token_summary": token_summary,
        "budget_result": budget_result,
        "context_string": final_context["context_string"],
        "block_breakdown": final_context["block_breakdown"],
        "nodes": [
            {
                "id": n.id,
                "title": n.title,
                "type": n.type,
                "block_assignment": n.block_assignment,
                "compression_level": n.compression_level,
                "retrieval_weight": n.retrieval_weight,
                "injection_weight": n.injection_weight,
                "distance_from_entry": n.distance_from_entry,
                "tokens_used": n.current_tokens(),
                "status": n.status
            }
            for n in nodes
        ]
    }


class ChatRequest(BaseModel):
    user_id: str
    patient_id: str
    message: str
    token_budget: int = 4000


from fastapi.responses import StreamingResponse
import json


@app.post("/chat")
def chat(request: ChatRequest):
    # 1. Fetch user
    user_result = supabase.table("users").select("*").eq("id", request.user_id).execute()
    if not user_result.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_result.data[0]

    # 2. Fetch patient
    patient_result = supabase.table("patients").select("*").eq("id", request.patient_id).execute()
    if not patient_result.data:
        raise HTTPException(status_code=404, detail="Patient not found")
    patient = patient_result.data[0]

    # 3. Fetch nodes — dynamic patient filtering
    nodes_result = supabase.table("candidate_nodes").select("*").execute()
    all_nodes = [CandidateNode(**n) for n in nodes_result.data]

    # Keep node if:
    # 1. patient_id is None (general hospital rule) OR
    # 2. patient_id matches current patient
    nodes = [
        n for n in all_nodes
        if n.patient_id is None or n.patient_id == request.patient_id
    ]

    # 4. Run composition
    nodes = assign_initial_compression(nodes)
    nodes = assign_blocks(nodes)

    context_result = build_context_string(
        nodes=nodes,
        user_name=user["name"],
        user_role=user["role"],
        org_name="Supra Multi-Specialty Hospital",
        patient_name=patient["name"]
    )

    system_prompt_tokens = count_tokens(context_result["system_prompt"])

    fit_to_budget(
        nodes=nodes,
        system_prompt_tokens=system_prompt_tokens,
        token_budget=request.token_budget,
        user_reserve=200
    )

    final_context = build_context_string(
        nodes=nodes,
        user_name=user["name"],
        user_role=user["role"],
        org_name="Supra Multi-Specialty Hospital",
        patient_name=patient["name"]
    )

    # 5. Send to Groq with streaming
    groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

    def generate():
        stream = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": final_context["system_prompt"]
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ],
            stream=True
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta

    return StreamingResponse(generate(), media_type="text/plain")