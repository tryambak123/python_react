
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import database_models


db_url = "postgresql://postgres:12345678@localhost:5432/fastapi_react"
engine = create_engine(db_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    database_models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    existing_count = db.query(database_models.Product).count()

    if existing_count == 0:
        products = [
            {"id": 1, "name": "Phone", "description": "A smartphone", "price": 699.99, "quantity": 50},
            {"id": 2, "name": "Laptop", "description": "A powerful laptop", "price": 999.99, "quantity": 30},
            {"id": 3, "name": "Pen", "description": "A blue ink pen", "price": 1.99, "quantity": 100},
            {"id": 4, "name": "Table", "description": "A wooden table", "price": 199.99, "quantity": 20},
        ]
        for product in products:
            db.add(database_models.Product(**product))
        db.commit()
        print("Database initialized with sample products.")

    db.close()
