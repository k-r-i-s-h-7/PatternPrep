import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from config import get_logger,config

# client = AsyncClient()
logger = get_logger(__name__)

class SupabaseConnectionManager:
    _instance = None
    _client: Optional[AsyncClient] = None
    _lock = asyncio.Lock()

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    async def get_client(self, user_key) -> AsyncClient:
        """Get or create Supabase client (singleton pattern).
        If user_key is provided, use it for RLS.
        """
        # If user_key is provided, always create a fresh client (for RLS)
        if user_key:
            return await self._create_client(user_key)

        # Otherwise, use singleton
        if self._client is None:
            async with self._lock:
                if self._client is None:
                    self._client = await self._create_client()
        return self._client
    
    async def _create_client(self, user_key=None) -> AsyncClient:
        url = config.SUPABASE_URL
        key = user_key or config.SUPABASE_API_KEY
        if not url or not key:
            raise ValueError("Missing SUPABASE_URL or SUPABASE_ANON_KEY")
        
        client = await AsyncClient.create(url,key)
        self._client = client
        logger.info("✅ Supabase client created")
        return client

    async def ensure_healthy(self):
        """Optional: verify client health"""
        try:
            await self._client.table("health_check").select("*").limit(1).execute()
        except Exception:
            logger.warning("⚠️ Supabase client unhealthy — recreating")
            await self._create_client()