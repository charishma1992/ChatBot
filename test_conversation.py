from langchain_core.messages import HumanMessage, AIMessage

# Step 1: Create conversation history
history = []

# Step 2: Add first user message
history.append(
    HumanMessage(content="What is Python?")
)

# Step 3: Add AI response
history.append(
    AIMessage(content="Python is a programming language.")
)

# Step 4: Add another user message
history.append(
    HumanMessage(content="What are its advantages?")
)

# Step 5: Display conversation history
for message in history:
    print(message.type, ":", message.content)