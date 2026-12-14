
import os
from typing import TypedDict, Annotated

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.graph.message import add_messages

from langchain_core.messages import HumanMessage
from langchain_core.prompts import (
    ChatPromptTemplate,
    MessagesPlaceholder
)
from langchain_google_genai import ChatGoogleGenerativeAI


# --------------------------------------------------
# 1. Define LangGraph State
# --------------------------------------------------

class ChatState(TypedDict):
    messages: Annotated[list, add_messages]


# --------------------------------------------------
# 2. Configure Gemini LLM using LangChain
# --------------------------------------------------

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is not configured")

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=api_key
)


# --------------------------------------------------
# 3. Create LangChain Prompt Template
# --------------------------------------------------

prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are a helpful AI Engineering tutor. "
        "Explain concepts in simple language with practical examples."
    ),
    MessagesPlaceholder(variable_name="messages")
])


# --------------------------------------------------
# 4. Create LangChain Chain
# --------------------------------------------------

chain = prompt | llm


# --------------------------------------------------
# 5. Create LangGraph Node
# --------------------------------------------------

def chatbot_node(state: ChatState):

    print("\nChatbot node executed")

    response = chain.invoke({
        "messages": state["messages"]
    })

    return {
        "messages": [response]
    }



# --------------------------------------------------
# 6. Configure PostgreSQL Checkpointer
# --------------------------------------------------
# --------------------------------------------------
# 6. Build LangGraph Workflow
# --------------------------------------------------

graph_builder = StateGraph(ChatState)

graph_builder.add_node("chatbot", chatbot_node)

graph_builder.add_edge(START, "chatbot")
graph_builder.add_edge("chatbot", END)

DB_URI = os.getenv("AI_ASSISTANT_DATABASE_URL")

if not DB_URI:
    raise ValueError("AI_ASSISTANT_DATABASE_URL is not configured")


# --------------------------------------------------
# 7. Execute Graph with PostgreSQL Persistence
# --------------------------------------------------

if __name__ == "__main__":

    with PostgresSaver.from_conn_string(DB_URI) as checkpointer:

        # Create checkpoint tables if they don't exist
        checkpointer.setup()

        # Compile graph with PostgreSQL checkpointer
        chatbot_graph = graph_builder.compile(
            checkpointer=checkpointer
        )

        while True:

            question = input("\nYou: ")

            if question.lower() in ["exit", "quit"]:
                break

            conversation_id = input("Conversation ID: ")

            config = {
                "configurable": {
                    "thread_id": conversation_id
                }
            }

            result = chatbot_graph.invoke(
                {
                    "messages": [
                        HumanMessage(content=question)
                    ]
                },
                config=config
            )

            print("\nGemini:", result["messages"][-1].text)
