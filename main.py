from fastapi import FastAPI, Depends, HTTPException
from passlib.context import CryptContext
from jose import JWTError, jwt
import bcrypt
from datetime import datetime, timedelta
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import database_models
from database import SessionLocal, engine
from models import Product, UserCreate, User, UserLogin
import os
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
from groq import Groq
#To use langchain, install it with pip install langchain
#I am using langchain to create a chatbot that can answer questions about the products in the database. The chatbot will use the OpenAI API to generate responses based on the user's input and the product information stored in the database.
#I am going to use RAG (Retrieval-Augmented Generation) to retrieve relevant product information from the database and provide it to the OpenAI API for generating responses. This will allow the chatbot to answer questions about the products in a more accurate and informative manner.
#I will use RAG for reading information from documents also
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_core.documents import Document


from langchain_groq import ChatGroq
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_classic.chains import create_retrieval_chain
from langchain_classic.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate

database_models.Base.metadata.create_all(bind=engine)
# Load API keys from a .env file
load_dotenv()

app = FastAPI()

# Enable CORS for the React frontend
origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "supersecret"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=30)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# list of products with 4 products like phones, laptops, pens, tables
products = [
    Product(id=1, name="Phone", description="A smartphone", price=699.99, quantity=50),
    Product(id=2, name="Laptop", description="A powerful laptop", price=999.99, quantity=30),
    Product(id=3, name="Pen", description="A blue ink pen", price=1.99, quantity=100),
    Product(id=4, name="Table", description="A wooden table", price=199.99, quantity=20),
]

product = Product(id=5, name="Chair", description="A comfortable chair", price=89.99, quantity=15)




def init_db():
    db = SessionLocal()

    existing_count = db.query(database_models.Product).count()

    if existing_count == 0:
        for product in products:
            db.add(database_models.Product(**product.model_dump()))
        db.commit()
        print("Database initialized with sample products.")
        
    db.close()

#init_db()    

@app.get("/products/")
def get_all_products(db: Session = Depends(get_db)):
    products = db.query(database_models.Product).all()
    return products


@app.get("/products/{product_id}")
def get_product_by_id(product_id: int, db: Session = Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if product:
        return product
    return {"error": "Product not found"}

@app.post("/products/")
def create_product(product: Product, db: Session = Depends(get_db)):
    db.add(database_models.Product(**product.model_dump()))
    db.commit()
    return {"message": "Product created successfully", "product": product}

@app.put("/products/{product_id}")
def update_product(product_id: int, product: Product, db: Session = Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db_product.name = product.name
    db_product.description = product.description
    db_product.price = product.price
    db_product.quantity = product.quantity
    db.commit()
    db.refresh(db_product)
    return {"message": "Product updated successfully", "product": db_product}


@app.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted successfully"}

@app.post("/register/")
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(database_models.User).filter(database_models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="User already registered")
    hashed_password = hash_password(user.password)
    
    db_user = database_models.User(email=user.email, fname=user.fname, lname=user.lname, password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return {
        "message": "User registered successfully",
        "user": {"id": db_user.id, "email": db_user.email, "fname": db_user.fname, "lname": db_user.lname},
    }
    
@app.post("/login/")
def login_user(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(database_models.User).filter(database_models.User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    return {
        "message": "Login successful",
        "user": {"id": db_user.id, "email": db_user.email, "fname": db_user.fname, "lname": db_user.lname},
    }
    
# Initialize OpenAI Client
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

oclient = OpenAI(api_key=OPENAI_API_KEY)
client = Groq(api_key=GROQ_API_KEY)


class ChatRequest(BaseModel):
    message: str   
    
@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a helpful AI assistant inside a web application."},
                {"role": "user", "content": request.message}
            ]
        )
        return {"reply": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

@app.post("/api/chat_with_rag")
async def chat_with_rag(request: ChatRequest):
    
    try:
        # 1. Initialize the Groq LLM (e.g., Llama 3 or DeepSeek models)
        llm = ChatGroq(
            model="llama-3.3-70b-versatile",
            temperature=0.0,
            api_key=GROQ_API_KEY,
        )
        # 2. Load and chunk your proprietary data
        # Replace 'knowledge_base.txt' with your document path
        with open("knowledge_base.txt", "w") as f:
            f.write("ACME Corp's internal server password policy requires a minimum of 16 characters including at least two numbers.")

        loader = TextLoader("knowledge_base.txt")
        documents = loader.load()

        text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        docs = text_splitter.split_documents(documents)

        # 3. Create vector embeddings and store them in ChromaDB
        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        vector_store = Chroma.from_documents(docs, embeddings)
        retriever = vector_store.as_retriever(search_kwargs={"k": 2})

        # 4. Construct the RAG Prompt Template
        system_prompt = (
            "You are an assistant for question-answering tasks. "
            "Use the following pieces of retrieved context to answer "
            "the question. If you don't know the answer, say that you "
            "don't know.\n\n"
            "Context:\n{context}"
        )
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{input}"),
        ])

        # 5. Build the Retrieval and Generation Pipeline
        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)

        # 6. Execute a query
        response = rag_chain.invoke({"input": request.message})
        reply = response.get("answer") or response.get("output_text") or response.get("result") or "No answer generated."
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    
    
    def ask_chatbot(user_message, conversation_history):
        # System prompt sets the rules and persona
        system_instruction = {
            "role": "system", 
            "content": "You are a concise, helpful barista at CoffeeCo. Keep answers brief, friendly, and under 50 words."
        }
        
        # Compile messages including history and the new user message
        messages = [system_instruction] + conversation_history + [{"role": "user", "content": user_message}]
        
        response = oclient.chat.completions.create(
            model="gpt-4o", # Or use your preferred LLM model
            messages=messages,
            temperature=0.7 # Adjusts creativity (0 is factual/strict, 1 is creative)
        )
        
        return response.choices[0].message.content

