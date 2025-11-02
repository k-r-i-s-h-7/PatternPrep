from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import List, Optional
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from config import config
from supabase import create_client, Client 
import voyageai
import subprocess, os, base64, pymupdf, uvicorn
from langchain_groq import ChatGroq
from Prompts import Prompts
from voyageai.client_async import AsyncClient
# ----------- Supabase Setup -----------
supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)

# ----------- Voyage API Setup -----------

voyage_client = AsyncClient(api_key=config.VOYAGE_API_KEY)
EMBED_MODEL = "voyage-large-2"


# ----------- FastAPI Setup -----------
app = FastAPI(title="JEE Question Generator + Supabase + Voyage Embeddings")

# ----------- Data Model -----------
class Question(BaseModel):
    question_text: str
    options: List[str]
    difficulty: int
    answer: str
    solution: str
    diagram_code:Optional[str]=None
    subject: str
    chapter: str
    topic: str
    subtopic: str


# ----------- LLM Setup -----------

model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=config.GEMINI_API_KEY)
model2 = ChatGroq(model="meta-llama/llama-4-maverick-17b-128e-instruct",api_key=config.GROQ_API_KEY)

llm_out = model.with_structured_output(Question)
chain = Prompts.original_prompt | llm_out

# ----------- Helper: Compile LaTeX to PNG -----------
async def compile_latex_to_png(latex_code: str, output_dir: str = "./diagrams") -> str:
    try:
        os.makedirs(output_dir, exist_ok=True)
        tex_file = os.path.join(output_dir, "diagram.tex")
        pdf_path = os.path.join(output_dir, "diagram.pdf")
        png_path = os.path.join(output_dir, "diagram.png")

        with open(tex_file, "w", encoding="utf-8") as f:
            f.write(latex_code)

        subprocess.run(
            ["pdflatex", "-interaction=nonstopmode", tex_file],
            cwd=output_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True,
            text=True
        )

        doc = pymupdf.open(pdf_path)
        page = doc.load_page(0)
        pix = page.get_pixmap(dpi=300)
        pix.save(png_path)

        with open(png_path, "rb") as img_file:
            encoded = base64.b64encode(img_file.read()).decode("utf-8")
        return encoded

    except Exception as e:
        print(f"❌ Diagram compile error: {e}")
        return ""


# ----------- Embedding Helpers -----------
def generate_embedding(subject: str, chapter: str, topic: str, subtopic: str):
    """Generate Voyage embedding for combined text."""
    combined_text = f"{subject} → {chapter} → {topic} → {subtopic}"
    response = voyage_client.embed([combined_text], model=EMBED_MODEL)
    return response.embeddings[0]  # list of floats

def check_existing_topic(embedding: list, threshold: float = 0.85):
    """Check if a similar topic/subtopic exists in Supabase."""
    try:
        query = supabase.rpc(
            "match_questions", 
            {
                "query_embedding": embedding,
                "match_threshold": threshold,
                "match_count": 1
            }
        ).execute()
        if query.data and len(query.data) > 0:
            return query.data[0]  # similar question found
    except Exception as e:
        print("Similarity search error:", e)
    return None

def insert_question_db(question: Question, embedding: list,diagram:str=None):
    """Insert question + embedding into Supabase."""
    data = {
        "question_text": question.question_text,
        "options": question.options,
        "difficulty": question.difficulty,
        "answer": question.answer,
        "solution": question.solution,
        "diagram_code": question.diagram_code,
        "subject": question.subject,
        "chapter": question.chapter,
        "topic": question.topic,
        "subtopic": question.subtopic,
        "embedding": embedding,
        "diagram":diagram
    }
    supabase.table("questions").insert(data).execute()

# ----------- WebSocket Endpoint -----------
@app.websocket("/ws/question")
async def question_websocket(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            user_prompt = await websocket.receive_text()
            if not user_prompt:
                await websocket.send_text("Please send a valid prompt.")
                continue

            await websocket.send_text("Generating question...")

            try:
                # Generate question
                res = await chain.ainvoke({"prompt": user_prompt})

                # Generate embedding for topic/subtopic
                embedding = await generate_embedding(res.subject, res.chapter, res.topic, res.subtopic)

                # Check if similar topic exists
                existing = check_existing_topic(embedding)
                if existing:
                    await websocket.send_text(f"Found similar subtopic: {existing['subtopic']}")
                else:
                    await websocket.send_text("New subtopic detected — adding to DB")

                # Insert question
                

                # Compile diagram if present
                question_data = res.dict()
                if res.diagram_code and res.diagram_code.strip():
                    diagram_img = await compile_latex_to_png(res.diagram_code)
                    if diagram_img:
                        question_data["diagram_image"] = diagram_img
                
                if question_data.get("diagram_image",None):
                    insert_question_db(res, embedding, diagram_img)
                else:
                    insert_question_db(res,embedding)

                await websocket.send_json(question_data)

                
            except Exception as e:
                await websocket.send_text(f"Error generating question: {str(e)}")

    except WebSocketDisconnect:
        print("Client disconnected")

# ----------- REST Endpoint to Get Questions -----------
@app.get("/get_questions")
async def get_questions(query: str):
    embedding = generate_embedding(query, query, query, query)  # Simple fallback for demo
    res = supabase.rpc(
        "match_questions",
        {"query_embedding": embedding, "match_threshold": 0.80, "match_count": 5}
    ).execute()
    return {"results": res.data}

@app.get("/")
def root():
    return {"message": "WebSocket running at /ws/question"}

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True)
