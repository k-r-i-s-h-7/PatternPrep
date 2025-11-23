# /Agents/Generator.py
from fastapi import WebSocket,WebSocketDisconnect
from database import generate_embedding,check_existing_topic,insert_question_db
from utils import compile_latex_to_png
from config import get_logger,config
import uuid,cv2,io
from supabase import AsyncClient

supabase_client = AsyncClient(config.SUPABASE_URL,config.SUPABASE_KEY)
logging  = get_logger(__name__)

import uuid

async def upload_image_to_supabase(img_array, remote_filename="processed_image.jpg"):
    # Generate a random unique filename
    random_prefix = str(uuid.uuid4())
    unique_filename = f"{random_prefix}_{remote_filename}"

    _, buffer = cv2.imencode('.jpg', img_array)
    binary_data = io.BytesIO(buffer.tobytes())

    await supabase_client.storage.from_(config.BUCKET_NAME).upload(
        path=unique_filename,
        file=binary_data.getvalue(),
        file_options={"content-type": "image/jpeg"}
    )

    # Generate public URL (if bucket is public)
    public_url = await supabase_client.storage.from_(config.BUCKET_NAME).get_public_url(unique_filename)
    return public_url


async def generate_questions(websocket, chain,topic, difficulty):
    try:

            try:
               
                res = await chain.ainvoke({"prompt": topic,"difficulty":difficulty})
                logging.info("Response retrieved successfully")
                embedding = await generate_embedding(res.subject, res.chapter, res.topic, res.subtopic)
                # existing = await check_existing_topic(embedding)
                # if existing:
                #     await websocket.send_text(f"Found similar subtopic: {existing['subtopic']}")
                # else:
                #     await websocket.send_text("New subtopic detected — adding to DB")
                question_id = str(uuid.uuid4())
                logging.info(f"Question id is : {question_id}")
                question_data = res.dict()
                question_data["id"] = question_id
                question_data["type"] = "question"
                if res.diagram_code and res.diagram_code.strip():
                    diagram_img = await compile_latex_to_png(res.diagram_code)
                    if diagram_img is not None:
                        diagram_link = await upload_image_to_supabase(diagram_img)
                        question_data["diagram_image"] = diagram_link
                    else:
                        diagram_link=None
                        question_data["diagram_image"] = None
                # print(f"The diagram link is{diagram_link}")
                if question_data.get("diagram_image",None) is not None:
                    
                    await insert_question_db(question_id,res, embedding, diagram_link)
                else:
                    print("Diagram image not found")
                    await insert_question_db(question_id,res,embedding)

                await websocket.send_json(question_data)

                final = res.dict()
                return final
            except Exception as e:
                # await websocket.send_text(f"Error generating question: {str(e)}")
                logging.error(f"Error generating question: {str(e)}",exc_info=True)

    except WebSocketDisconnect:
        print("Client disconnected")

async def retriever(websocket:WebSocket,topic:str):
    pass