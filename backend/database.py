import pysqlite3
import sys
sys.modules['sqlite3'] = pysqlite3
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# 开发环境使用 SQLite，生产环境使用 PostgreSQL
if os.getenv('DATABASE_URL'):
    # 生产环境：使用 PostgreSQL
    from config import settings
    engine = create_engine(settings.DATABASE_URL)
else:
    # 开发环境：使用 SQLite
    db_path = os.path.join(os.path.dirname(__file__), 'dev.db')
    engine = create_engine(f'sqlite:///{db_path}', connect_args={'check_same_thread': False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
