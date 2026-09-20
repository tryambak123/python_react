from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import database_models
from database import get_db
from models import UserCreate, UserLogin
from security import hash_password, verify_password

router = APIRouter(tags=["auth"])


@router.post("/register/")
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(database_models.User).filter(database_models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="User already registered")

    hashed_password = hash_password(user.password)
    db_user = database_models.User(
        email=user.email,
        fname=user.fname,
        lname=user.lname,
        password=hashed_password,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": db_user.id,
            "email": db_user.email,
            "fname": db_user.fname,
            "lname": db_user.lname,
        },
    }


@router.post("/login/")
def login_user(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(database_models.User).filter(database_models.User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "user": {
            "id": db_user.id,
            "email": db_user.email,
            "fname": db_user.fname,
            "lname": db_user.lname,
        },
    }
