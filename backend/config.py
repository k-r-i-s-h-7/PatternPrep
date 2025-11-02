
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    

    
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    CARTESIA_API_KEY = os.getenv("CARTESIA_API_KEY")
    NEO4J_URI = os.getenv("NEO4J_URI")
    NEO4J_USERNAME = os.getenv("NEO4J_USERNAME")
    NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
    VOYAGE_API_KEY = os.getenv("VOYAGE_API_KEY")
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

config = Config()
