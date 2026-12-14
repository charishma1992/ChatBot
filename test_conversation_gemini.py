import os

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import (
    ChatPromptTemplate,
    MessagesPlaceholder
)
from langchain_core.messages import HumanMessage, AIMessage


# Step 1: Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY")
)


# Step 2: Create prompt template
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful Python tutor. Explain concepts simply."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}")
])


# Step 3: Create previous conversation
history = [
    HumanMessage(content="What is Python?"),
    AIMessage(content="Python is a programming language.")
]


# Step 4: Connect prompt and model
chain = prompt | llm


# Step 5: Invoke the chain
response = chain.invoke({
    "history": history,
    "question": "What are its advantages?"
})


# Step 6: Display response
print("\nAI Assistant:")
print(response.text)