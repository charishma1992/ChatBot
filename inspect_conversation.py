
import os
from langgraph.checkpoint.postgres import PostgresSaver

DB_URI = os.getenv("AI_ASSISTANT_DATABASE_URL")

if not DB_URI:
    raise ValueError("Database URL is not configured")

with PostgresSaver.from_conn_string(DB_URI) as checkpointer:

    config = {
        "configurable": {
            "thread_id": "101"
        }
    }

    checkpoint = checkpointer.get_tuple(config)

    if checkpoint is None:
        print("No conversation found")
    else:
        messages = checkpoint.checkpoint["channel_values"]["messages"]

        
        for message in messages:

            print(f"\n{message.type.upper()}:")

            if isinstance(message.content, str):
                print(message.content)

            elif isinstance(message.content, list):
                for block in message.content:
                    if isinstance(block, dict) and block.get("type") == "text":
                        print(block.get("text", ""))

