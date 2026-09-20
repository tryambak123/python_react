# agent.py
import os
from tools import search_products_in_db  
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
#from langgraph.prebuilt import create_react_agent
from langchain.agents import create_agent

@tool
def product_search_tool(query: str) -> str:
    """Use this tool to search for products in the store database."""
    return search_products_in_db(query)

# Initialize LLM and Agent
model = ChatOpenAI(model="gpt-4o", temperature=0)
tools = [product_search_tool]
agent_executor = create_agent(model, tools)
