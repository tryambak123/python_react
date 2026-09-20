from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import database_models
from database import engine, init_db
from routes.auth import router as auth_router
from routes.chat import router as chat_router
from routes.products import router as products_router


database_models.Base.metadata.create_all(bind=engine)

app = FastAPI()

origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "API is running"}


app.include_router(products_router)
app.include_router(auth_router)
app.include_router(chat_router)

init_db()
