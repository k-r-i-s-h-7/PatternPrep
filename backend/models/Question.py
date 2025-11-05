# /Agents/Questions.py
from pydantic import BaseModel
from typing import List,Optional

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