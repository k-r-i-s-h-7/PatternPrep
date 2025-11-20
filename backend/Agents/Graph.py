# /Agents/Graph.py
# from IPython.display import Image,display
from langchain_core.messages import AIMessageChunk,message_chunk_to_message
from Agents import generate_questions as question_generator
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from typing import List, Optional,TypedDict, Annotated
from langchain_google_genai import ChatGoogleGenerativeAI
from config import config, get_logger
from langchain_core.messages import AIMessage
from langchain_groq import ChatGroq
from utils import Prompts
from langgraph.graph.message import add_messages
from langgraph.graph import StateGraph,START,END
import uuid
from langchain_core.tools import tool
from models import Question

logging = get_logger(__name__)

# from app
# === Define State ===  

class State(TypedDict):
    input: str
    messages: Annotated[List, add_messages]
    chat_history: list
    websocket:WebSocket
    final_msg:str


# === Define Tool ===

async def get_questions(topic: str, type:str, difficulty:int) -> str:
    """Generates questions using LLMs or retrieves questions from database
    Args: 
        topic: the question generated will be based on this topic
        type: "PYQ" or "AI" deciding which method to use to get the questions"""
    pass


# === Define Agents ===
class Agents:

    def __init__(self):
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=config.GEMINI_API_KEY)
        self.model2 = ChatGroq(model="meta-llama/llama-4-maverick-17b-128e-instruct", api_key=config.GROQ_API_KEY)

        self.Generator_prompt = Prompts.original_prompt
        self.Chatbot_prompt = Prompts.chatbot_prompt
        self.chatbot = self.Chatbot_prompt | self.model.bind_tools([get_questions])
        self.generator = self.Generator_prompt | self.model2.with_structured_output(Question)


    async def chatbot_node(self, state: State):
        """Chatbot node logic (can use the prompt and model)"""
        id = uuid.uuid4()
        input_msg = state["input"]
        chat_history = state["chat_history"]
        websocket = state["websocket"]
        logging.info(f"Input in _llm_response is:{input_msg}")
        content_tokens = []
        chunks = AIMessageChunk("")
        async for chunk in self.chatbot.astream({
            ""
            "prompt":input_msg,
            "chat_history":chat_history
        }):
            chunks+=chunk
            if hasattr(chunk, "content") and chunk.content:
                content_tokens.append(chunk.content)
                if hasattr(chunk, "response_metadata"):
                    finish_reason = chunk.response_metadata.get("finish_reason")

                # await asyncio.sleep(0)
                send = {
                    "type": "chat",
                    "id":str(id),
                    "content": chunk.content,
                    "finish": "yes" if (finish_reason=="stop" or finish_reason=="STOP") else "no"
                }
                # print(f"chunk content is : {chunk.content}")
                # logging.info(f"The sent response is : {send}")
                await websocket.send_json({
                    "type": "chat",
                    "id":str(id),
                    "content": chunk.content if isinstance(chunk.content,str) else chunk.content[0]["text"],
                    "finish": "yes" if (finish_reason=="stop" or finish_reason=="STOP") else "no"
                })
                logging.info(f"Content sent in websocket : {chunk.content}")
        final_msg = message_chunk_to_message(chunks)
        # logging.info(f"Final message is : {final_msg.content}")
        return {"messages": final_msg, "final_msg":final_msg.content}

    async def generate_questions(self,state:State):
        logging.info("Entered generator node: ")
        message:AIMessage = state["messages"][-1]
        websocket = state["websocket"]
        tool_call = message.tool_calls[0]
        name = tool_call["name"]
        args = tool_call["args"]
        topic = args["topic"]
        type = args["type"]
        difficulty = args["difficulty"]
        
        if type == "PYQ":
            question = await question_generator(websocket,self.generator,topic, difficulty)
        else:
            question = await question_generator(websocket,self.generator,topic, difficulty)
            logging.info(f"The question generated is : {question}")

        return {"final_msg":str(question)}

    async def router(self, state: State):
        """Decide next step based on message tool calls."""
        message: AIMessage = state["messages"][-1]
        if message.tool_calls:
            return "Generator"
        else:
            return "END"

    def build_graph(self):
        graph = StateGraph(State)

        # Add nodes
        graph.add_node("Chatbot", self.chatbot_node)
        graph.add_node("Generator", self.generate_questions)  # ToolNode

        graph.add_edge(START, "Chatbot")
        graph.add_conditional_edges("Chatbot", self.router, {
            "Generator": "Generator",
            "END": END
        })
        graph.add_edge("Generator", END)

        # Compile the graph
        self.app = graph.compile()
        logging.info("Graph compiled successfully")

        # Display the LangGraph structure as Mermaid PNG
        # display(Image(data=app.get_graph().draw_mermaid_png()))

        return self.app
    async def get_response(self, input:str,chat_history:List,messages:dict,websocket:WebSocket):
        res = await self.app.ainvoke({
            "input":input,
            "chat_history":chat_history,
            "messages":messages,
            "websocket":websocket
        })
        return res


graph = Agents()
graph.build_graph()
