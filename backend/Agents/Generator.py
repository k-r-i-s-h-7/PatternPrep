from fastapi import WebSocket,WebSocketDisconnect


from database import generate_embedding,check_existing_topic,insert_question_db
from utils import compile_latex_to_png
from config import get_logger
logging  = get_logger(__name__)
async def generate_questions(websocket, chain,topic):
    try:

            try:
               
                res = await chain.ainvoke({"prompt": topic})
                logging.info("Response retrieved successfully")
                embedding = await generate_embedding(res.subject, res.chapter, res.topic, res.subtopic)
                existing = check_existing_topic(embedding)
                if existing:
                    await websocket.send_text(f"Found similar subtopic: {existing['subtopic']}")
                else:
                    await websocket.send_text("New subtopic detected — adding to DB")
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