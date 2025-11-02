from neo4j import AsyncGraphDatabase
from config import config
import json
import base64

class Neo4jApp:
    async def initialise(self):
        self.driver = AsyncGraphDatabase.driver(
            config.NEO4J_URI, 
            auth=(config.NEO4J_USERNAME, config.NEO4J_PASSWORD)
        )

    async def close(self):
        await self.driver.close()

    async def create_schema(self):
        """
        Creates unique constraints for all nodes in the JEE graph.
        """
        async with self.driver.session(database="neo4j") as session:
            constraints = [
                "CREATE CONSTRAINT IF NOT EXISTS FOR (s:Subject) REQUIRE s.name IS UNIQUE",
                "CREATE CONSTRAINT IF NOT EXISTS FOR (c:Chapter) REQUIRE c.name IS UNIQUE",
                "CREATE CONSTRAINT IF NOT EXISTS FOR (t:Topic) REQUIRE t.name IS UNIQUE",
                "CREATE CONSTRAINT IF NOT EXISTS FOR (st:Subtopic) REQUIRE st.name IS UNIQUE"
            ]
            for q in constraints:
                await session.run(q)
            print("✅ Schema constraints created successfully.")

    async def insert_subject_structure(self, subject_name, chapters):
        """
        Inserts a subject and all its nested chapters, topics, subtopics, and question data.
        
        chapters = {
            "Chapter Name": {
                "Topic Name": {
                    "Subtopic Name": {
                        "question_data": {...},
                        "image": "optional_base64_or_url"
                    }
                }
            }
        }
        """
        async with self.driver.session(database="neo4j") as session:
            for chapter, topics in chapters.items():
                for topic, subtopics in topics.items():
                    for subtopic, details in subtopics.items():
                        question_data_json = json.dumps(details.get("question_data", {}))
                        image_data = details.get("image", None)

                        await session.run("""
                            MERGE (s:Subject {name: $subject})
                            MERGE (c:Chapter {name: $chapter})
                            MERGE (t:Topic {name: $topic})
                            MERGE (st:Subtopic {name: $subtopic})
                            MERGE (s)-[:HAS_CHAPTER]->(c)
                            MERGE (c)-[:HAS_TOPIC]->(t)
                            MERGE (t)-[:HAS_SUBTOPIC]->(st)
                            SET st.question_data = $question_data,
                                st.image = $image
                        """, 
                        subject=subject_name,
                        chapter=chapter,
                        topic=topic,
                        subtopic=subtopic,
                        question_data=question_data_json,
                        image=image_data)
            print(f"✅ Inserted structure for subject: {subject_name}")

    async def get_all_questions(self, subject_name):
        """
        Retrieves all subtopics with question data and optional image.
        """
        records, summary, _ = await self.driver.execute_query("""
            MATCH (s:Subject {name: $subject})-[:HAS_CHAPTER]->(:Chapter)-[:HAS_TOPIC]->(:Topic)-[:HAS_SUBTOPIC]->(st:Subtopic)
            RETURN st.name AS subtopic, st.question_data AS question_data, st.image AS image
        """, subject=subject_name, database_="neo4j")

        print(f"\n📚 Questions for {subject_name}:")
        for record in records:
            print(f"Subtopic: {record['subtopic']}")
            print(f"Question Data: {json.loads(record['question_data'])}")
            if record['image']:
                print(f"🖼️ Image: {record['image'][:50]}...")  # print preview only
            print("-----")

        print(f"⏱ Query completed in {summary.result_available_after} ms.")


# Example usage
if __name__ == "__main__":
    app = Neo4jApp()
    app.create_schema()

    # Example Physics data with image
    # with open("diagram.png", "rb") as img_file:
    #     base64_image = base64.b64encode(img_file.read()).decode("utf-8")

    physics_data = {
        "Mechanics": {
            "Laws of Motion": {
                "Newton’s Laws": {
                    "question_data": {
                        "question": "A block of mass 5kg is on a frictionless table. What is its acceleration when a 10N force is applied?",
                        "options": ["1 m/s²", "2 m/s²", "3 m/s²", "4 m/s²"],
                        "answer": "2 m/s²",
                        "difficulty": "Easy"
                    },
                    "image": None  # Store as base64
                }
            }
        }
    }

    chemistry_data = {
        "Physical Chemistry": {
            "Thermodynamics": {
                "First Law": {
                    "question_data": {
                        "question": "What does the first law of thermodynamics state?",
                        "options": [
                            "Energy can be created and destroyed",
                            "Energy can be transformed but not created or destroyed"
                        ],
                        "answer": "Energy can be transformed but not created or destroyed",
                        "difficulty": "Medium"
                    },
                    "image": None
                }
            }
        }
    }

    maths_data = {
        "Algebra": {
            "Quadratic Equations": {
                "Roots of Equations": {
                    "question_data": {
                        "question": "If x² - 5x + 6 = 0, find the roots.",
                        "options": ["2 and 3", "3 and 4", "1 and 6", "2 and 4"],
                        "answer": "2 and 3",
                        "difficulty": "Easy"
                    },
                    "image": None
                }
            }
        }
    }

    app.insert_subject_structure("Physics", physics_data)
    app.insert_subject_structure("Chemistry", chemistry_data)
    app.insert_subject_structure("Mathematics", maths_data)

    app.get_all_questions("Physics")

    app.close()
