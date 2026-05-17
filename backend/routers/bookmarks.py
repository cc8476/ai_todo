from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Bookmark
from schemas import BookmarkResponse, BookmarkUpdate

router = APIRouter(prefix="/bookmarks", tags=["bookmarks"])

@router.get("", response_model=BookmarkResponse)
def get_bookmark(db: Session = Depends(get_db)):
    bookmark = db.query(Bookmark).first()
    if not bookmark:
        bookmark = Bookmark()
        db.add(bookmark)
        db.commit()
        db.refresh(bookmark)
    return bookmark

@router.put("", response_model=BookmarkResponse)
def update_bookmark(bookmark_update: BookmarkUpdate, db: Session = Depends(get_db)):
    bookmark = db.query(Bookmark).first()
    if not bookmark:
        bookmark = Bookmark()
        db.add(bookmark)
    
    if bookmark_update.content is not None:
        bookmark.content = bookmark_update.content
    
    db.commit()
    db.refresh(bookmark)
    return bookmark