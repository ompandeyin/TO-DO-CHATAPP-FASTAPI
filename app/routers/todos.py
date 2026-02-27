from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from .. import schemas, crud, models
from ..deps import get_current_user

router = APIRouter(prefix="/todos", tags=["todos"])

@router.post("", response_model=schemas.TodoOut, status_code=status.HTTP_201_CREATED)
def create(todo_in: schemas.TodoCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return crud.create_todo(db, owner_id=user.id, todo_in=todo_in)

@router.get("", response_model=list[schemas.TodoOut])
def list_(
    q: str | None = Query(default=None, description="Search in title/description"),
    completed: bool | None = Query(default=None),
    priority: int | None = Query(default=None, ge=1, le=5),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return crud.list_todos(db, owner_id=user.id, q=q, completed=completed, priority=priority, skip=skip, limit=limit)

@router.get("/{todo_id}", response_model=schemas.TodoOut)
def get_one(todo_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    todo = crud.get_todo(db, owner_id=user.id, todo_id=todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@router.patch("/{todo_id}", response_model=schemas.TodoOut)
def patch(todo_id: int, todo_in: schemas.TodoUpdate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    todo = crud.get_todo(db, owner_id=user.id, todo_id=todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return crud.update_todo(db, todo=todo, todo_in=todo_in)

@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(todo_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    todo = crud.get_todo(db, owner_id=user.id, todo_id=todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    crud.delete_todo(db, todo=todo)
    return None
