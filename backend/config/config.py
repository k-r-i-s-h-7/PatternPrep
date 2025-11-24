
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    

    
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    CARTESIA_API_KEY = os.getenv("CARTESIA_API_KEY")
    NEO4J_URI = os.getenv("NEO4J_URI")
    NEO4J_USERNAME = os.getenv("NEO4J_USERNAME")
    NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
    VOYAGE_API_KEY = os.getenv("VOYAGE_API_KEY")
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
    REDIS_URL = "redis://localhost:6379/0"
    BUCKET_NAME = "JEE_Question_images"

config = Config()
