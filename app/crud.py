from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import datetime
from . import models, schemas
from .security import hash_password, verify_password

# ---------- Users ----------
def get_user_by_email(db: Session, email: str) -> models.User | None:
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user_in: schemas.UserCreate) -> models.User:
    user = models.User(
        email=str(user_in.email).lower(),
        full_name=user_in.full_name,
        password_hash=hash_password(user_in.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def authenticate_user(db: Session, email: str, password: str) -> models.User | None:
    user = get_user_by_email(db, email.lower())
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user

# ---------- Todos ----------
def create_todo(db: Session, owner_id: int, todo_in: schemas.TodoCreate) -> models.Todo:
    todo = models.Todo(
        title=todo_in.title,
        description=todo_in.description,
        priority=todo_in.priority,
        due_date=todo_in.due_date,
        completed=False,
        owner_id=owner_id,
    )
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo

def get_todo(db: Session, owner_id: int, todo_id: int) -> models.Todo | None:
    return db.query(models.Todo).filter(models.Todo.id == todo_id, models.Todo.owner_id == owner_id).first()

def list_todos(
    db: Session,
    owner_id: int,
    q: str | None = None,
    completed: bool | None = None,
    priority: int | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[models.Todo]:
    query = db.query(models.Todo).filter(models.Todo.owner_id == owner_id)

    if q:
        like = f"%{q.strip()}%"
        query = query.filter((models.Todo.title.ilike(like)) | (models.Todo.description.ilike(like)))

    if completed is not None:
        query = query.filter(models.Todo.completed == completed)

    if priority is not None:
        query = query.filter(models.Todo.priority == priority)

    return query.order_by(models.Todo.created_at.desc()).offset(skip).limit(min(limit, 100)).all()

def update_todo(db: Session, todo: models.Todo, todo_in: schemas.TodoUpdate) -> models.Todo:
    data = todo_in.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(todo, k, v)
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo

def delete_todo(db: Session, todo: models.Todo) -> None:
    db.delete(todo)
    db.commit()
