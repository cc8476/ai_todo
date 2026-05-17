from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class BookmarkBase(BaseModel):
    content: Optional[str] = ""

class BookmarkCreate(BookmarkBase):
    pass

class BookmarkUpdate(BaseModel):
    content: Optional[str] = None

class BookmarkResponse(BookmarkBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True