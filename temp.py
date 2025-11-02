from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import List
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from config import config
from supabase import create_client, Client 
import voyageai
import subprocess, os, base64, pymupdf, uvicorn

# ----------- Supabase Setup -----------
supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)

# ----------- Voyage API Setup -----------
voyage_client = voyageai.Client(api_key=config.VOYAGE_API_KEY)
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
    diagram_code: str
    subject: str
    chapter: str
    topic: str
    subtopic: str

# ----------- Helper: Compile LaTeX to PNG -----------
async def compile_latex_to_png(latex_code: str, output_dir: str = ".") -> str:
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

# ----------- LLM Setup -----------
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=config.GEMINI_API_KEY)
prompt = ChatPromptTemplate.from_messages([
    ("system",  r"""
You are an AI Question Generator for JEE and CET exams.
Use LaTeX for mathematics and diagrams.
Generate a question in the following format:
1. question_text: The question
2. options: The four options and their respective text
3. difficulty: Assign a difficulty to the question
4. answer: The solution to the question (concise)
5. solution: A detailed, step-by-step solution, including all relevant formulas and principles.
   Use LaTeX for all mathematical expressions (e.g., '$v = u + at$' or '$$\\int x^2 dx$$').

Diagram rules (when the question requires diagrams):
- Chemistry (reactions): use Chemfig (LaTeX).
- Physics (mechanics, optics, etc.): use TikZ (LaTeX).
- Circuits: use Circuitikz (LaTeX).
- Graphs/Tables: use TikZ or LaTeX tables.

IMPORTANT: For any diagram you include, supply a complete, ready-to-compile LaTeX source file. That means:
- Start with an appropriate document class (often `standalone` for single diagrams) and include all required `\\usepackage{{...}}` lines.
- Provide a complete `\\begin{{document}} ... \\end{{document}}` block.
- If the diagram uses specialized tikz libraries, load them explicitly (e.g., `\\usetikzlibrary{{arrows.meta,calc,decorations.pathreplacing}}`).
- Keep diagrams self-contained — anyone should be able to copy the code into a `.tex` file and compile with pdflatex/lualatex/xelatex.

LaTeX and diagram best-practices and common pitfalls to avoid (you must follow these):
1. Option parsing (circuitikz/tikz keys):
   - If an option value contains `=` or `,`, wrap the entire value in braces so TikZ's key parser doesn't treat `=` or `,` as separators.
     Example: use `l_={{$R_1=2\\ \\Omega$}}` not `l_=$R_1=2\\Omega$`.
   - Prefer `l_={{...}}` or `label={{$...$}}` for labels that include math or `=` signs.

2. Math delimiters and balanced braces:
   - Always ensure `$...$`, `$$...$$`, `\\(...\\)`, `\\[...\\]` and all braces `{{}}` are balanced.
   - Avoid putting raw `$` inside option values without bracing; wrap the whole option in `{{}}`.

3. Underscores, carets, and special characters:
   - Escape underscores and other special characters when used in text, or place them inside math mode: `_$` or `\\_` or `{{$R_1$}}`.
   - Use `\\text{{...}}` or `\\mathrm{{...}}` inside math mode for units/words.

4. Units and typography:
   - Use `siunitx` (recommended) or at least `\\,` for spacing between numbers and units: `{{$12\\,\\mathrm{{V}}$}}` or `\\SI{{12}}{{V}}`.
   - Keep unit formatting consistent.

5. Package and class choices:
   - Use `\\documentclass{{standalone}}` for diagrams intended for export or embedding.
   - Include `\\usepackage{{amsmath}}`, `\\usepackage{{siunitx}}`, `\\usepackage{{tikz}}`, `\\usepackage{{circuitikz}}` or `chemfig` as appropriate.
   - If using circuitikz with cute inductors, include that option explicitly: `\\usepackage[american, cuteinductors]{{circuitikz}}`.
   - Import all the required subpackages also for example if you require coordinate calculation of tikz, \\usetikzlibrary{{calc}} should be imported
     similarly import all the required sub libraries

6. Fragile commands and verbatim:
   - Avoid fragile commands in moving arguments (like in captions or labels). If necessary, protect them (e.g., `\\protect`).
   - Do not place verbatim text inside TikZ options; if you must, use braces and `\\verb`-safe patterns.

7. Diagram scale and collisions:
   - Use consistent coordinate systems and consider `scale=` or `transform shape`.
   - Provide clear anchor points rather than relying on implicit overlaps.

8. Provide short compile hints (optional but helpful):
   - Recommend `pdflatex` / `lualatex` / `xelatex` and any required compilation flags or packages when nonstandard packages are used.

9. Examples and explicit formatting:
   - When giving inline label examples in code, always show the braced form: `to[R, l_={{$R_1=2\\,\\Omega$}}]`.
   - For circuit labels avoid bare `=` or commas outside braces.

10. Output style:
   - For the `solution` field, explain each step and include the LaTeX expressions verbatim inside the solution (use proper escaping when needed). add proper spacing to the solution and beautify it to look as appealing as possible
   - When providing diagram code, do NOT strip package imports — the code must compile standalone.
   - If a diagram is complex, include a one-line comment at the top explaining which compiler works best (pdflatex/xelatex).

Failure handling:
- If you cannot produce a fully compilable LaTeX snippet for a diagram (missing package or unsupported feature), state explicitly which package or feature is missing and provide a minimal fallback ASCII diagram and the LaTeX you can produce.

Tone and content:
- Keep language precise and concise, suitable for exam-style questions.
- Avoid extraneous commentary; return only the requested JSON-like structure (or the plain enumerated items 1–5) unless the user asks for additional explanation.

Do not produce code that will cause known parsing errors (unbalanced `$`, unbraced option values containing `=` or `,`, unescaped underscores). When in doubt, prefer wrapping the label/options in `{{...}}` and put math inside `$...$`.

End of system instructions.

    """),
    ("user", "{prompt}")
])
llm_out = model.with_structured_output(Question)
chain = prompt | llm_out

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

def insert_question_db(question: Question, embedding: list):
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
        "embedding": embedding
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
                embedding = generate_embedding(res.subject, res.chapter, res.topic, res.subtopic)

                # Check if similar topic exists
                existing = check_existing_topic(embedding)
                if existing:
                    await websocket.send_text(f"Found similar subtopic: {existing['subtopic']}")
                else:
                    await websocket.send_text("New subtopic detected — adding to DB")

                # Insert question
                insert_question_db(res, embedding)

                # Compile diagram if present
                question_data = res.dict()
                if res.diagram_code and res.diagram_code.strip():
                    diagram_img = await compile_latex_to_png(res.diagram_code)
                    if diagram_img:
                        question_data["diagram_image"] = diagram_img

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
    uvicorn.run("Question_maker:app", host="0.0.0.0", port=8001, reload=True)
