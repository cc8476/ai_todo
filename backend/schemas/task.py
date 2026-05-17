from pydantic import BaseModel, field_validator, ConfigDict
from typing import Optional, List, Any
from datetime import date, datetime
import json

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    project_id: Optional[str] = None
    priority: Optional[int] = 3
    status: Optional[str] = "pending"
    has_due_date: Optional[bool] = False
    due_date: Optional[date] = None
    critical_paths: Optional[List[str]] = []

    @field_validator('critical_paths', mode='before')
    @classmethod
    def parse_critical_paths(cls, v):
        if v is None:
            return []
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return []
        return v

    @field_validator('critical_paths')
    @classmethod
    def validate_critical_paths(cls, v):
        if v:
            for path in v:
                if len(path) > 100:
                    raise ValueError(f'Critical path must be at most 100 characters: {path}')
        return v or []

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    project_id: Optional[str] = None
    priority: Optional[int] = None
    status: Optional[str] = None
    has_due_date: Optional[bool] = None
    due_date: Optional[date] = None
    critical_paths: Optional[List[str]] = None
    completed_at: Optional[datetime] = None

    @field_validator('critical_paths', mode='before')
    @classmethod
    def parse_critical_paths(cls, v):
        if v is None:
            return None
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return []
        return v

    @field_validator('critical_paths')
    @classmethod
    def validate_critical_paths(cls, v):
        if v is not None:
            for path in v:
                if len(path) > 100:
                    raise ValueError(f'Critical path must be at most 100 characters: {path}')
        return v

class TaskStatusUpdate(BaseModel):
    status: str

class TaskResponse(TaskBase):
    id: str
    completed_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)