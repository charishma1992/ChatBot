import os

from langchain_google_genai import ChatGoogleGenerativeAI

from langchain_core.prompts import (
    ChatPromptTemplate,
    MessagesPlaceholder
)

from langchain_core.chat_history import InMemoryChatMessageHistory

from langchain_core.runnables.history import RunnableWithMessageHistory


# Step 1: Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY")
)


# Step 2: Create prompt
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful Python tutor. Explain simply."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}")
])


# Step 3: Create normal chain
chain = prompt | llm


# Step 4: Create session storage
store = {}


# Step 5: Retrieve history using session ID
def get_session_history(session_id: str):

    if session_id not in store:
        store[session_id] = InMemoryChatMessageHistory()

    return store[session_id]


# Step 6: Wrap chain with message history
chat_chain = RunnableWithMessageHistory(
    chain,
    get_session_history,
    input_messages_key="question",
    history_messages_key="history"
)


# Step 7: First question
response1 = chat_chain.invoke(
    {"question": "What is Python?"},
    config={"configurable": {"session_id": "chat-101"}}
)

print("\nAI:", response1.text)


# Step 8: Follow-up question
response2 = chat_chain.invoke(
    {"question": "What are its advantages?"},
    config={"configurable": {"session_id": "chat-101"}}
)

print("\nAI:", response2.text)


# Step 9: Inspect stored history
print("\nStored conversation:")

for message in get_session_history("chat-101").messages:
    print(message.type, ":", message.content)