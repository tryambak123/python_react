import os

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from groq import Groq
from langchain_community.document_loaders import TextLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_classic.chains import create_retrieval_chain
from langchain_classic.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from langchain_text_splitters import RecursiveCharacterTextSplitter
from openai import OpenAI

load_dotenv()

router = APIRouter(tags=["chat"])

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

oclient = OpenAI(api_key=OPENAI_API_KEY)
client = Groq(api_key=GROQ_API_KEY)


class ChatRequest(BaseModel):
    message: str


@router.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {"role": "system", "content": "You are a helpful AI assistant inside a web application."},
                {"role": "user", "content": request.message},
            ],
        )
        return {"reply": response.choices[0].message.content}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post("/api/chat_with_rag")
async def chat_with_rag(request: ChatRequest):
    try:
        llm = ChatGroq(
            model="openai/gpt-oss-120b",
            temperature=0.0,
            api_key=GROQ_API_KEY,
        )

        with open("knowledge_base.txt", "w", encoding="utf-8") as file:
            file.write(
                "ACME Corp's internal server password policy requires a minimum of 16 characters "
                "including at least two numbers. India is a south Asian country. It has great history "
                "of advanced knowledge, civilization and prosperity. Delhi is capital of India"
            )

        loader = TextLoader("knowledge_base.txt")
        documents = loader.load()

        text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        docs = text_splitter.split_documents(documents)

        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        vector_store = Chroma.from_documents(docs, embeddings)
        retriever = vector_store.as_retriever(search_kwargs={"k": 2})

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

        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)

        response = rag_chain.invoke({"input": request.message})
        reply = response.get("answer") or response.get("output_text") or response.get("result") or "No answer generated."
        return {"reply": reply}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
