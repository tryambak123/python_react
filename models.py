
from typing import Optional
from pydantic import BaseModel


class Product(BaseModel):
    id: int
    name: str
    description: str
    price: float
    quantity: int


class UserCreate(BaseModel):
    email: str
    password: str
    fname: str
    lname: str

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    id: int
    fname: str
    lname: str
    email: str
    password: str
