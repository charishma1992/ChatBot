import os

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate


# Step 1: Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY")
)


# Step 2: Create prompt template
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an AI Engineering tutor. Explain concepts in simple language with practical examples."),
    ("human", "{question}")
])


# Step 3: Get user question
question = input("Enter your question: ")


# Step 4: Prepare prompt
chain = prompt | llm

response = chain.invoke({
    "question": question
})


# Step 6: Display answer
print("\nAI Assistant:")
print(response.text)