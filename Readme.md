
# 📝 JEE Question Generator with Supabase & VoyageAI

## Project Overview

This project is an **AI-powered JEE & CET question generator** for Physics, Chemistry, and Mathematics. It leverages **LangChain**, **Google Gemini LLM**, **VoyageAI embeddings**, and **Supabase** to generate exam-quality questions, solutions, and diagrams. The application also supports real-time question generation through a **WebSocket interface**.

<p align="center">
  <img src="image.png" alt="Diagram" width="700">
</p>

* Generates multiple-choice questions with LaTeX-formatted solutions.
* Creates high-quality diagrams using TikZ, Chemfig, and Circuitikz.
* Stores questions, embeddings, and diagrams in Supabase for retrieval and similarity search.
* Provides a REST API to fetch questions based on query embeddings.

---

## ⚙️ Features

1. **AI Question Generation**
   * Physics, Chemistry, Mathematics support.
   * Step-by-step solutions formatted in LaTeX.
   * Diagrams automatically generated and compiled into images.

2. **Embedding-based Similarity**

   * Uses VoyageAI embeddings for subject, chapter, topic, subtopic.
   * Checks for similar questions before adding to the database.

3. **Database Integration**

   * Supabase stores questions, solutions, diagrams, and embeddings.
   * Supports similarity search and retrieval of top matches.

4. **Real-time WebSocket Interface**

   * `/ws/question` for generating questions interactively.
   * Sends generated questions, solutions, and diagram images to clients.

5. **REST API**

   * `/get_questions` for fetching questions similar to a user query.
   * Returns question metadata and optional diagram images.

---

## 🛠️ Tech Stack

| Layer               | Technology                                        |
| ------------------- | ------------------------------------------------- |
| Backend             | FastAPI, Python                                   |
| AI / LLM            | Google Gemini (LangChain structured outputs)      |
| Embeddings          | VoyageAI `voyage-large-2`                         |
| Database            | Supabase (PostgreSQL + RPC for similarity search) |
| Diagram Compilation | pdflatex, pymupdf                                 |
| WebSocket           | FastAPI WebSocket                                 |

---

## 📂 Project Structure

```
project-root/
│
├── Question_maker.py      # Main FastAPI app
├── config.py              # API keys, URLs, and environment variables
├── requirements.txt       # Python dependencies
├── README.md
└── utils/
    ├── latex_compile.py   # LaTeX to PNG compilation helper
    └── embeddings.py      # VoyageAI embedding functions
```

---

## 🚀 Usage

1. **Install dependencies**

```bash
pip install -r requirements.txt
```

2. **Set environment variables** in `config.py`:

```python
SUPABASE_URL = "https://<your-supabase-url>"
SUPABASE_KEY = "<your-supabase-key>"
VOYAGE_API_KEY = "<your-voyage-api-key>"
GEMINI_API_KEY = "<your-gemini-api-key>"
```

3. **Run the FastAPI app**

```bash
uvicorn Question_maker:app --host 0.0.0.0 --port 8001 --reload
```

4. **Access endpoints**

* WebSocket: `ws://localhost:8001/ws/question`
* REST: `http://localhost:8001/get_questions?query=Newton's Laws`

---

## 📝 Database Setup

1. **Create `questions` table**:

```sql
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    question_text TEXT,
    options TEXT[],
    difficulty INT,
    answer TEXT,
    solution TEXT,
    diagram_code TEXT,
    diagram_image TEXT,
    subject TEXT,
    chapter TEXT,
    topic TEXT,
    subtopic TEXT,
    embedding FLOAT8[]
);
```

2. **Add `diagram_image` column** if not present:

```sql
ALTER TABLE questions
ADD COLUMN diagram_image TEXT;
```

3. **RPC function `match_questions`** for embedding similarity search.

---

## 🏗️ Current Tasks

* [x] WebSocket interface for real-time question generation.
* [x] Supabase integration with embedding storage.
* [x] LaTeX compilation to base64 PNG diagrams.
* [x] Similarity check before adding new questions.
* [ ] Error handling & logging improvements.
* [ ] Frontend interface for visualization (React/Next.js).
* [ ] Convert database system to use Supabase storage instead for images
* [ ] Multi agent pipeline for dynamic question generation and creation

---

## 🔮 Next Tasks

* Implement **question categorization** by subject, chapter, and difficulty for easier filtering. 
* Add **question versioning** to track changes and updates. 
* Optimize **VoyageAI embedding usage** for batch operations. 
* Enhance **diagram compilation** to support multi-page diagrams. 
* Create **admin panel** to review and approve generated questions. 
* See bottlenecks, Try to get ⬆️ Accuracy and ⬆️ speed. 
* Diagram inside database. 
* Question paper generation - test ui and system. 
* User progress 

---

## 🎯 Final Goal

Build a fully **automated, exam-quality question generator** with:

1. Interactive WebSocket and REST APIs.
2. Seamless Supabase storage and embedding-based retrieval.
3. AI-generated LaTeX diagrams for all subjects.
4. Real-time question generation with front-end integration.
5. Scalable architecture for thousands of questions and topics.

---

## 💡 Tips

* Always validate LaTeX diagrams separately to avoid compilation errors.
* Store embeddings as `FLOAT8[]` in Supabase for optimal similarity searches.
* For large deployments, consider **async task queues** (Celery/RQ) for diagram generation.

---

If you want, I can also **create a visually rich version of this README** with badges, GIFs of WebSocket usage, and diagram previews so it looks like a production-ready project page.

Do you want me to do that next?
