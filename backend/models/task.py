from sqlalchemy import Column, String, Text, Integer, Boolean, Date, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func
from database import Base
import uuid
import json

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"))
    title = Column(String(200), nullable=False)
    description = Column(Text)
    status = Column(String(20), default="pending")
    priority = Column(Integer, default=3)
    has_due_date = Column(Boolean, default=False)
    due_date = Column(Date, nullable=True)
    critical_paths = Column(Text, default="[]")
    completed_at = Column(TIMESTAMP, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
    
    @property
    def critical_paths_list(self):
        if self.critical_paths is None:
            return []
        if isinstance(self.critical_paths, list):
            return self.critical_paths
        try:
            return json.loads(self.critical_paths)
        except:
            return []
    
    @critical_paths_list.setter
    def critical_paths_list(self, value):
        self.critical_paths = json.dumps(value) if value else "[]"