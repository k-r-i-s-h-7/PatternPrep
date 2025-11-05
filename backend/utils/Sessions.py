import secrets
from redis.asyncio import Redis,ConnectionPool
import redis.asyncio as redis
import json
import uuid
from config import config, setup_logging,get_logger
from database import redis_manager
logger = get_logger(__name__)

redis_client = redis_manager.get_client()
class RedisSessions:
    def __init__(self, ttl=1200):
        """
        :param redis_url: Redis connection URL
        :param ttl: Session time-to-live in seconds (default 20 minutes)
        """
        
        self.redis = redis_client
        self.ttl = ttl  

    async def create_session(self, session_id:str,user_id: str, resume: str = "", job_desc: str = "") -> str:
        """
        Creates a new session and stores metadata in Redis.
        """
        
        await self.redis.hset(f"session:{session_id}", mapping={
            "user_id": user_id,
            "resume": resume,
            "job_description": job_desc
        })
        
        await self.redis.delete(f"session:{session_id}:history")  
        await self.redis.expire(f"session:{session_id}", self.ttl)
        await self.redis.expire(f"session:{session_id}:history", self.ttl)
        return session_id

    async def get_session_user_id(self, session_id: str):
        """
        Returns just the user_id for a session, or None if session doesn't exist.
        More efficient than fetching all session data.
        """

        user_id = await self.redis.hget(f"session:{session_id}", "user_id")
        return user_id if user_id else None

    async def add_resume(self, session_id: str, resume: str):
        
        await self.redis.hset(f"session:{session_id}", "resume", resume)
        await self.redis.expire(f"session:{session_id}", self.ttl)

    async def add_jobdescription(self, session_id: str, job_desc: str):

        await self.redis.hset(f"session:{session_id}", "job_description", job_desc)
        await self.redis.expire(f"session:{session_id}", self.ttl)

    async def append_conversation(self, session_id: str, message: str, role: str = "user"):
        """
        Appends a message to the conversation with role: 'user' or 'assistant'.
        """

        msg_data = json.dumps({"role": role, "content": message})
        await self.redis.rpush(f"session:{session_id}:history", msg_data)
        await self.redis.expire(f"session:{session_id}:history", self.ttl)

    async def get_session(self, session_id: str) -> dict:
        """
        Returns session metadata and conversation history (with roles).
        """
        
        meta = await self.redis.hgetall(f"session:{session_id}")
        if not meta:
            return None
        meta = {k: v for k, v in meta.items()}
        # logger.info(f"Session history:\n{meta}")
        conv_raw = await self.redis.lrange(f"session:{session_id}:history", 0, -1)
        conv = [json.loads(msg) for msg in conv_raw]
        meta["conversation_history"] = conv
        
        return meta
    
    async def delete_session(self, session_id: str) -> bool:
        """
        Deletes a session and its conversation history from Redis.
        Returns True if the session existed and was deleted, False otherwise.
        """
        keys_to_delete = [f"session:{session_id}", f"session:{session_id}:history"]
        deleted_count = await self.redis.delete(*keys_to_delete)
        return deleted_count > 0
    async def shutdown(self):
        await redis_client.close()
        
