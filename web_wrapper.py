import subprocess
import atexit
from flask import Flask, render_template, request, redirect

app = Flask(__name__)

process =  subprocess.Popen(
    ["python3", "main.py"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
    stdin=subprocess.PIPE,
    text=True,
    bufsize=1
)

def send_command(cmd):
    if process.poll() is None: 
        process.stdin.write(cmd + '\n')
        process.stdin.flush()


@atexit.register
def cleanup():
    send_command('Q')
    process.terminate()

@app.route('/')
def index():
    import os
    songs = [f for f in os.listdir("music") if f.endswith(".mp3")] if os.path.isdir("music") else []
    return render_template('index.html', songs=songs)

@app.route('/action/<cmd>')
def action(cmd):
    send_command(cmd)
    return redirect('/')

if __name__ == '__main__':
    app.run(debug=False, port=5000)
