
import requests

# Step 1: Ollama API URL
url = "http://localhost:11434/api/generate"

# Step 2: Prepare the prompt
payload = {
    "model": "llama3.1:8b",
    "prompt": input("Enter your question: "),
    "stream": False
}

# Step 3: Send HTTP POST request
response = requests.post(url, json=payload)

# Step 4: Extract the AI response
result = response.json()

# Step 5: Display the answer
print(result["response"])
