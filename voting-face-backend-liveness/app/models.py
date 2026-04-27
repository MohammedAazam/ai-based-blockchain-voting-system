from pydantic import BaseModel
from typing import Optional

class EnrollResponse(BaseModel):
    success: bool
    voter_id: str
    name: str
    num_embeddings: int
    message: str

class VerifyResponse(BaseModel):
    success: bool
    verified: bool
    voter_id: Optional[str] = None
    name: Optional[str] = None
    similarity: Optional[float] = None
    liveness_score: Optional[float] = None
    message: str
