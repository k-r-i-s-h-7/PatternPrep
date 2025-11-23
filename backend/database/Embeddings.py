# /database/Embeddings.py
from typing import Optional
from voyageai.client_async import AsyncClient as VoyageAsyncClient
from config import config, get_logger
from supabase.client import AsyncClient as SupabaseAsyncClient
from models import Question
voyage_client = VoyageAsyncClient(api_key=config.VOYAGE_API_KEY)
supabase_client = SupabaseAsyncClient(supabase_url=config.SUPABASE_URL,supabase_key=config.SUPABASE_KEY)
EMBED_MODEL = "voyage-large-2"
import uuid, cv2, io
logging = get_logger(__name__)
# ----------- Embedding Helpers -----------
async def generate_embedding(
    subject: Optional[str] = None,
    chapter: Optional[str] = None,
    topic: Optional[str] = None,
    subtopic: Optional[str] = None,
    query_text: Optional[str] = None
):
    """Generate Voyage embedding for structured or free-text query."""
    try:

        if query_text:
            combined_text = query_text
        else:
            combined_text = f"{subject or ''} → {chapter or ''} → {topic or ''} → {subtopic or ''}"
        
        response = await voyage_client.embed([combined_text], model=EMBED_MODEL)
        return response.embeddings[0]  # note: correct async usage
    except Exception as e:
        logging.error(f"Error generating embeddings : {e}",exc_info=True)


async def check_existing_topic(embedding: list, threshold: float = 0.85):
    """Check if a similar topic/subtopic exists in Supabase."""
    try:
        query = await supabase_client.rpc(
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
        logging.error(f"Similarity search error: {e}")
    return None

async def insert_question_db(question_id:str,question: Question, embedding: list,diagram=None):
    """Insert question + embedding into Supabase."""
    try:
        
        data = {
            "id":question_id,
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
            "diagram": [diagram] if diagram else None
        }
        await supabase_client.table("questions").insert(data).execute()
    except Exception as e:
        logging.error(f"Error inserting question : {e}",exc_info=True)