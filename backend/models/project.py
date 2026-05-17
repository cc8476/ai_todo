from sqlalchemy import Column, String, Text, Integer, Date, TIMESTAMP
from sqlalchemy.sql import func
from database import Base
import uuid

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(200), nullable=False)
    description = Column(Text)
    priority = Column(Integer, default=3)
    target_date = Column(Date)
    status = Column(String(20), default="active")
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
