
from langchain_groq import ChatGroq

from app.config import GROQ_API_KEY


if not GROQ_API_KEY:
    raise ValueError("Groq API key was not loaded. Check your .env file.")


llm = ChatGroq(
    model="openai/gpt-oss-120b",
    api_key=GROQ_API_KEY
)


response = llm.invoke("Explain what SQL is in two simple sentences.")

print("Groq Response:")
print(response.content)
