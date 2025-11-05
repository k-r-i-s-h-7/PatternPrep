# app/database/redis_manager.py
import redis.asyncio as redis
from redis.asyncio import ConnectionPool
from config import config, get_logger

logger = get_logger(__name__)

class RedisManager:
    _instance = None
    _pool = None
    _client = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def get_client(self):
        """Get Redis client with connection pooling"""
        if self._pool is None:
            # Create connection pool with proper settings
            self._pool = ConnectionPool.from_url(
                config.REDIS_URL,
                decode_responses=True,
                max_connections=20,  # Max connections in pool
                retry_on_timeout=True,
                socket_keepalive=True,
                socket_keepalive_options={}
            )
            
        if self._client is None:
            self._client = redis.Redis(connection_pool=self._pool)
            
        return self._client
    
    async def close(self):
        """Properly close all connections"""
        if self._client:
            await self._client.close()
        if self._pool:
            await self._pool.disconnect()
        logger.info("Redis connections closed")

# Singleton instance
redis_manager = RedisManager()