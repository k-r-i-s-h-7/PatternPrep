from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
# from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from config import config,get_logger
from supabase import create_client, Client 
# import voyageai
from middleware.Auth import verify_jwt_token
import subprocess, os, base64, pymupdf, uvicorn
from langchain_groq import ChatGroq
from utils import Prompts
from voyageai.client_async import AsyncClient
import tempfile
# from Agents import Question
from database import generate_embedding,insert_question_db,check_existing_topic
from Agents import Agents,graph
# ----------- Supabase Setup -----------

supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)

# ----------- Agent Setup -----------

EMBED_MODEL = "voyage-large-2"
graph = Agents()
graph.build_graph()

# ----------- FastAPI Setup -----------

logging = get_logger(__name__)
app = FastAPI(title="JEE Question Generator + Supabase + Voyage Embeddings")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*","OPTIONS"],
    allow_headers=["*","Authorization"],
)

import redis.asyncio as aioredis
import uuid

# -------- Redis Setup ---------
redis_client = aioredis.from_url(
    config.REDIS_URL,
    encoding="utf-8",
    decode_responses=True
)

# Save message in Redis (cached history)
async def cache_message(session_id: str, sender: str, message: str):
    key = f"chat:{session_id}"
    await redis_client.rpush(key, f"{sender}::{message}")
    await redis_client.expire(key, 60 * 60 * 24)  # 24 hours cache


# Save message permanently in Supabase
def save_message_db(session_id: str, sender: str, message: str):
    supabase.table("chat_messages").insert({
        "session_id": session_id,
        "sender": sender,
        "message": message
    }).execute()


# Create a new chat session for each connection
def create_chat_session(user_id: str):
    res = supabase.table("chat_sessions").insert({
        "user_id": user_id
    }).execute()
    return res.data[0]["id"]


# Retrieve cached chat history
async def load_cached_history(session_id: str):
    key = f"chat:{session_id}"
    history = await redis_client.lrange(key, 0, -1)
    formatted = []

    for entry in history:
        sender, msg = entry.split("::", 1)
        formatted.append((sender, msg))

    return formatted

# ----------- WebSocket Endpoint -----------
@app.websocket("/ws/question")
async def question_websocket(websocket: WebSocket):
    await websocket.accept()

    # 1️⃣ Receive auth packet
    auth_data = await websocket.receive_json()

    if auth_data.get("type") != "auth" or "token" not in auth_data:
        await websocket.close(code=4001, reason="Authentication required")
        return

    token = auth_data["token"]

    # 2️⃣ Verify JWT
    try:
        user = verify_jwt_token(token)
        user_id = user.get("sub")
        logging.info(f"WebSocket authenticated: {user_id}")
    except Exception as e:
        logging.error(f"WebSocket auth failed: {str(e)}")
        await websocket.close(code=4003, reason="Invalid token")
        return

    # 3️⃣ Create new chat session
    session_id = create_chat_session(user_id)
    logging.info(f"New chat session created: {session_id}")

    # 4️⃣ Load chat history from Redis (if reconnect)
    chat_history = await load_cached_history(session_id)

    while True:
        try:
            user_prompt = await websocket.receive_text()

            # Cache + store User message
            await cache_message(session_id, "user", user_prompt)
            save_message_db(session_id, "user", user_prompt)

            # Call your graph agent
            response = await graph.get_response(
                input=user_prompt,
                chat_history=chat_history,
                messages=[],
                websocket=websocket
            )

            bot_msg = response["final_msg"]

            # Cache + store Bot message
            await cache_message(session_id, "chatbot", bot_msg)
            save_message_db(session_id, "chatbot", bot_msg)

            # Update session chat history
            chat_history.append(("user", user_prompt))
            chat_history.append(("chatbot", bot_msg))

            logging.info(f"[Session {session_id}] Updated chat history")

        except Exception as e:
            logging.error(f"WebSocket error: {str(e)}",exc_info=True)
            break

@app.get("/generate_paper")
async def generate():
    pass

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from datetime import datetime
import json
import os

class EvidenceQuestion(BaseModel):
    question_id: str
    question_text: str
    source: Optional[str] = ""
    exam_type: Optional[str] = "JEE PYQ"
    difficulty: Optional[str] = "Medium"


class Variation(BaseModel):
    variation_id: str
    title: str
    description: str
    difference_from_main_pattern: str
    additional_steps: List[str]
    example_question: str


class FailureCase(BaseModel):
    case_id: str
    mistake_description: str
    why_it_happens: str
    how_to_avoid: str


class Trick(BaseModel):
    trick_id: str
    title: str
    description: str
    when_to_use: str
    example: str
    time_saved_sec: Optional[int] = None


class SolvingStep(BaseModel):
    step_number: int
    title: str
    description: str
    substeps: List[str] = []
    warnings: List[str] = []


class SolvingTechnique(BaseModel):
    core_method: dict
    steps: List[SolvingStep]
    common_approach: str
    time_saving_tips: List[str]


class Metadata(BaseModel):
    pattern_id: str
    chapter: str
    subject: str
    class_: str = Field(..., alias="class")
    difficulty: str
    risk_of_wrong_answer: str
    expected_time_sec: int
    validation_status: str
    created_at: str
    updated_at: str


class Pattern(BaseModel):
    metadata: Metadata
    pattern_name: str
    pattern_summary: str
    solving_technique: SolvingTechnique
    tricks: List[Trick]
    failure_cases: List[FailureCase]
    variations: List[Variation]
    evidence_questions: List[EvidenceQuestion]
    tags: List[str] = []
    related_patterns: List[str] = []


# --------------------------------------------------------------------
# 2. GEMINI MODEL
# --------------------------------------------------------------------

model = ChatGoogleGenerativeAI(
    model="gemini-1.5-pro",
    temperature=0.15,
    max_output_tokens=4096,
    api_key=config.GEMINI_API_KEY
)


# --------------------------------------------------------------------
# 3. KILLER PROMPT FOR PYQ → PATTERN GENERATION
# --------------------------------------------------------------------

KILLER_PROMPT = PromptTemplate.from_template("""
You are an expert JEE Physics educator and pattern recognition analyst.

Extract the underlying **solving pattern** from these JEE PYQs.  
You must output a single pattern that generalizes all these questions.

Follow the EXACT schema:

{schema}

---

### PYQs TO ANALYZE:
{questions}

---

### REQUIREMENTS
1. Understand the repeated structure among all these PYQs.
2. Identify the core principle, solving pipeline, and variations.
3. Produce:
   - A strong pattern name
   - Summary
   - Solving technique: core method + steps
   - Tricks (time-saving)
   - Failure cases
   - Variations
   - Evidence questions: use the PYQs themselves
4. Deterministic IDs:
   - pattern_id: "{class_number}_{chapter_slug}_pattern_001"
   - trick ids: trick_1, trick_2, …
   - failure ids: fail_1, fail_2, …
   - variation ids: var_1, var_2, …
   - evidence ids: evid_1, evid_2, …
5. Output ONLY valid JSON per schema.

Begin now.
""")


# --------------------------------------------------------------------
# 4. INPUT MODEL — User only gives class, chapter, and file path
# --------------------------------------------------------------------

class PYQFileInput(BaseModel):
    class_number: str
    chapter_slug: str
    json_file_path: str  # File containing PYQs


# --------------------------------------------------------------------
# 5. ENDPOINT — loads PYQs from JSON file
# --------------------------------------------------------------------

@app.post("/get_patterns")
async def get_patterns(payload: PYQFileInput):
    class_number = payload.class_number
    chapter_slug = payload.chapter_slug
    chapter_name = chapter_slug.replace("-", " ").title()

    # ------------------------------
    # Read PYQs from JSON file
    # ------------------------------
    if not os.path.exists(payload.json_file_path):
        raise HTTPException(status_code=400, detail="JSON file does not exist")

    try:
        with open(payload.json_file_path, "r", encoding="utf-8") as f:
            raw = json.load(f)

        # Handle both formats:
        # Format A: { "questions": [ {id, text}, ... ] }
        # Format B: [ "question text", "..." ]
        questions_list = []

        if isinstance(raw, dict) and "questions" in raw:
            for q in raw["questions"]:
                if isinstance(q, dict):
                    questions_list.append(q.get("text", ""))
                else:
                    questions_list.append(str(q))
        elif isinstance(raw, list):
            questions_list = [str(q) for q in raw]
        else:
            raise Exception("Invalid JSON format")

        if len(questions_list) == 0:
            raise Exception("No questions found in JSON")

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error loading JSON: {e}")


    # ------------------------------
    # Build prompt
    # ------------------------------
    prompt = KILLER_PROMPT.format(
        schema=Pattern.schema_json(indent=2),
        class_number=class_number,
        chapter_slug=chapter_slug,
        chapter_name=chapter_name,
        questions="\n".join(f"- {q}" for q in questions_list),
    )

    try:
        # Call Gemini
        response = model.invoke(prompt)

        # Parse structured output
        pattern_obj = Pattern.parse_raw(response.content)

        return pattern_obj

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model parsing error: {e}")


# ----------- REST Endpoint to Get Questions -----------
@app.get("/get_questions")
async def get_questions(query: str):
    # Generate semantic embedding for natural query
    embedding = await generate_embedding(query_text=query)

    # Perform similarity search in Supabase
    res = supabase.rpc(
        "match_questions",
        {
            "query_embedding": embedding,
            "match_threshold": 0.80,
            "match_count": 100
        }
    ).execute()
    print(f"Results are: {res}")
    return {"results": res.data}

@app.post("/answer-questions")
async def user_score():
    pass

@app.get("/")
def root():
    return {"message": "WebSocket running at /ws/question"}

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True,reload_excludes="backend/app_logs",ws_ping_interval=60,ws_ping_timeout=40)
