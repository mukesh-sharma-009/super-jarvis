from flask import Flask, request, jsonify
import whisper
from TTS.api import TTS
from ollama import Client
import wikipediaapi
import requests
import sqlite3
import os
from dotenv import load_dotenv
import pyparsing as pp
from googleapiclient.discovery import build
import re

load_dotenv()

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static'
whisper_model = whisper.load_model(os.getenv("WHISPER_MODEL"))
tts = TTS(os.getenv("COQUI_MODEL")).to("cpu")
ollama_client = Client()
wiki = wikipediaapi.Wikipedia("en")
conn = sqlite3.connect("tasks.db", check_same_thread=False)
conn.execute("CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, task TEXT, due_date TEXT)")
conn.commit()
wiki_conn = sqlite3.connect(os.getenv("WIKI_DUMP_PATH"), check_same_thread=False)

@app.route("/process", methods=["POST"])
def process_command():
    user_input = ""
    if request.json.get("text"):
        user_input = request.json["text"]
    elif request.files.get("audio"):
        audio_file = request.files["audio"]
        audio_path = os.path.join(app.config['UPLOAD_FOLDER'], "temp.wav")
        audio_file.save(audio_path)
        result = whisper_model.transcribe(audio_path)
        user_input = result["text"]
        os.remove(audio_path)
    else:
        return jsonify({"error": "No input provided"}), 400

    response = automatic_search(user_input)

    audio_path = os.path.join(app.config['UPLOAD_FOLDER'], "output.wav")
    tts.tts_to_file(text=response, file_path=audio_path)
    return jsonify({
        "text_response": response,
        "audio_response": "/static/output.wav"
    })

def is_online():
    try:
        requests.get("https://www.google.com", timeout=3)
        return True
    except:
        return False

def automatic_search(query):
    query_lower = query.lower()
    if "calculate" in query_lower:
        return handle_calculation(query)
    elif "define" in query_lower:
        return handle_definition(query)
    elif "wikipedia" in query_lower:
        query = query_lower.replace("wikipedia", "").strip()
        return search_wikipedia(query, offline=not is_online())
    elif "weather" in query_lower:
        city = query_lower.replace("weather", "").strip()
        return get_weather(city) if is_online() else "Weather requires internet."
    elif "news" in query_lower:
        return get_news() if is_online() else "News requires internet."
    elif "remind me" in query_lower or "add task" in query_lower:
        task = query.replace("remind me", "").replace("add task", "").strip()
        return add_task(task)
    elif "show tasks" in query_lower:
        return show_tasks()
    else:
        return general_search(query)

# Functions for search, weather, news, tasks (same as previous response)
def search_wikipedia(query, offline=False):
    if offline:
        cursor = wiki_conn.execute("SELECT content FROM articles WHERE title LIKE ? LIMIT 1", (f"%{query}%",))
        result = cursor.fetchone()
        return result[0][:500] if result else f"No offline Wikipedia page for '{query}'."
    else:
        page = wiki.page(query)
        return page.summary[:500] if page.exists() else f"No Wikipedia page for '{query}'."

def handle_calculation(input_text):
    try:
        expr = re.sub(r"calculate", "", input_text, flags=re.IGNORECASE).strip()
        result = eval(expr, {"__builtins__": {}})
        return f"Result: {result}"
    except:
        return "Invalid calculation."

def handle_definition(input_text):
    query = re.sub(r"define", "", input_text, flags=re.IGNORECASE).strip()
    return search_wikipedia(query, offline=not is_online())

def get_weather(city):
    url = f"https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true"
    res = requests.get(url).json()
    temp = res["current_weather"]["temperature"]
    return f"The current temperature in {city} is {temp}°C."

def get_news():
    url = "http://rss.cnn.com/rss/cnn_topstories.rss"
    return "Latest news: Check CNN top stories (RSS feed placeholder)."

def add_task(task):
    conn.execute("INSERT INTO tasks (task) VALUES (?)", (task,))
    conn.commit()
    return f"Task '{task}' added."

def show_tasks():
    cursor = conn.execute("SELECT task FROM tasks")
    tasks = [row[0] for row in cursor.fetchall()]
    return "Your tasks: " + ", ".join(tasks) if tasks else "No tasks."

def general_search(query):
    if is_online():
        try:
            service = build("customsearch", "v1", developerKey=os.getenv("GOOGLE_API_KEY"))
            res = service.cse().list(q=query, cx=os.getenv("GOOGLE_CSE_ID")).execute()
            if "items" in res and len(res["items"]) > 0:
                return res["items"][0]["snippet"][:500]
        except:
            pass
        return search_wikipedia(query, offline=False)
    else:
        try:
            response = ollama_client.chat(model=os.getenv("OLLAMA_MODEL"), messages=[
                {"role": "user", "content": query}
            ])["message"]["content"]
            return response
        except:
            return search_wikipedia(query, offline=True)

if __name__ == "__main__":
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    app.run(host="0.0.0.0", port=8000)