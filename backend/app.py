from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
# from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from config import config
from supabase import create_client, Client 
# import voyageai
import subprocess, os, base64, pymupdf, uvicorn
from langchain_groq import ChatGroq
from utils import Prompts
from voyageai.client_async import AsyncClient
import tempfile
from Agents import Question
from database import generate_embedding,insert_question_db,check_existing_topic
from utils import compile_latex_to_png
from Agents import Agents,graph
# ----------- Supabase Setup -----------

supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)

# ----------- Voyage API Setup -----------

voyage_client = AsyncClient(api_key=config.VOYAGE_API_KEY)
EMBED_MODEL = "voyage-large-2"

# ----------- FastAPI Setup -----------

app = FastAPI(title="JEE Question Generator + Supabase + Voyage Embeddings")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*","OPTIONS"],
    allow_headers=["*","Authorization"],
)


model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=config.GEMINI_API_KEY)
model2 = ChatGroq(model="meta-llama/llama-4-maverick-17b-128e-instruct",api_key=config.GROQ_API_KEY)

llm_out = model.with_structured_output(Question)
chain = Prompts.original_prompt | llm_out



# ----------- WebSocket Endpoint -----------
@app.websocket("/ws/question")
async def question_websocket(websocket: WebSocket):
    await websocket.accept()
    chat_history = []
    while True:
        user_prompt = await websocket.receive_text()
        graph = Agents()
        graph.build_graph()
        response = await graph.get_response(input=user_prompt,chat_history=chat_history,messages=[],websocket=websocket)
        chat_history.append(("user",user_prompt))
        chat_history.append(("chatbot",response))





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
    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True)
