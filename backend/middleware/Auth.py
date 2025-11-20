from config import config
import jwt
from jwt import PyJWTError
from config import get_logger 
from fastapi import HTTPException,Depends
from fastapi.security import HTTPBearer 
logger = get_logger(__name__) 
# Hello world this is krish

def verify_jwt_token(token: str) -> dict:
    """
    Verifies a Supabase JWT signed with HS256 (service_role secret or anon secret).
    Returns the decoded payload if valid.
    Raises an exception if invalid or expired.
    """
    if not config.SUPABASE_JWT_SECRET:
        raise RuntimeError("SUPABASE_JWT_SECRET not set in environment")

    try:
        # decode and verify signature
        payload = jwt.decode(
            token,
            config.SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated",
            options={
                "verify_exp":True,
                "verify_aud":True,
                "require_exp": True,
                "require_aud": True,
                "verify_iss": True
                },  
        )
        # logger.info(f"Token is :\n{payload}")
        return payload
    except PyJWTError as e:
        logger.exception(f"Invalid token: {str(e)}")
        raise ValueError(f"Invalid token: {str(e)}")
    except Exception as e:
        logger.exception(f"Invalid token: {str(e)}")
        raise ValueError(f"Invalid token: {str(e)}")
    
oauth2_scheme=HTTPBearer()



async def get_current_user(token = Depends(oauth2_scheme)):
    
    # logger.info(f"Token received by FastAPI:{str(token)}")
    try:
        user = verify_jwt_token(token.credentials)
        return user
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")