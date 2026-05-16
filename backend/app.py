from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import subprocess
import uuid
import datetime

app = Flask(__name__)
CORS(app)

# Paths
BASE_DIR = os.path.dirname(__file__)
TESTS_DIR = os.path.join(BASE_DIR, 'tests')
HISTORY_FILE = os.path.join(BASE_DIR, 'execution_history.json')
SCHEDULE_FILE = os.path.join(BASE_DIR, 'schedule.json')
LOGS_FILE = os.path.join(BASE_DIR, 'framework.log')

# Ensure directories exist
for d in [TESTS_DIR]:
    if not os.path.exists(d):
        os.makedirs(d)

# Initialize files
for f in [HISTORY_FILE, SCHEDULE_FILE]:
    if not os.path.exists(f):
        with open(f, 'w') as fh:
            json.dump([], fh)

def log_event(message, level="INFO"):
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(LOGS_FILE, 'a') as f:
        f.write(f"[{timestamp}] [{level}] {message}\n")

RUNNER_DIR = os.path.join(os.path.dirname(BASE_DIR), 'rest-assured-runner')
RUNNER_JAR = os.path.join(RUNNER_DIR, 'target', 'rest-assured-runner-1.0-SNAPSHOT.jar')

@app.route('/api/tests', methods=['GET'])
def get_tests():
    tests = []
    for filename in os.listdir(TESTS_DIR):
        if filename.endswith('.json'):
            with open(os.path.join(TESTS_DIR, filename), 'r') as f:
                try:
                    data = json.load(f)
                    data['id'] = filename.replace('.json', '')
                    tests.append(data)
                except:
                    continue
    return jsonify(tests)

@app.route('/api/tests', methods=['POST'])
def create_test():
    data = request.json
    test_id = str(uuid.uuid4())[:8]
    data['id'] = test_id
    
    file_path = os.path.join(TESTS_DIR, f"{test_id}.json")
    with open(file_path, 'w') as f:
        json.dump(data, f, indent=2)
    
    log_event(f"Created new test: {data.get('testName')} ({test_id})")
    return jsonify(data), 201

@app.route('/api/tests/<test_id>', methods=['DELETE'])
def delete_test(test_id):
    file_path = os.path.join(TESTS_DIR, f"{test_id}.json")
    if os.path.exists(file_path):
        os.remove(file_path)
        log_event(f"Deleted test: {test_id}")
        return jsonify({"message": "Test deleted"}), 200
    return jsonify({"error": "Test not found"}), 404

@app.route('/api/execute/<test_id>', methods=['POST'])
def execute_test(test_id):
    file_path = os.path.join(TESTS_DIR, f"{test_id}.json")
    if not os.path.exists(file_path):
        return jsonify({"error": "Test not found"}), 404
    
    with open(file_path, 'r') as f:
        test_data = json.load(f)

    # Determine executable
    maven_cmd = "mvn.cmd" if os.name == 'nt' else "mvn"
    cmd = []
    if os.path.exists(RUNNER_JAR):
        cmd = ["java", "-jar", RUNNER_JAR, file_path]
    else:
        import shutil
        if shutil.which("mvn"): maven_cmd = "mvn"
        elif shutil.which("mvn.cmd"): maven_cmd = "mvn.cmd"
        else:
            fallback_path = r"c:\Users\laksh\Downloads\apache-maven-3.9.12-bin\apache-maven-3.9.12\bin\mvn.cmd"
            maven_cmd = fallback_path if os.path.exists(fallback_path) else "mvn"

        cmd = [maven_cmd, "-f", os.path.join(RUNNER_DIR, "pom.xml"), "compile", "exec:java", 
               f"-Dexec.mainClass=com.framework.runner.TestExecutor", 
               f"-Dexec.args={file_path}"]
    
    log_event(f"Executing test {test_id}...")

    try:
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        try:
            stdout, stderr = process.communicate(timeout=60)
        except subprocess.TimeoutExpired:
            process.kill()
            return jsonify({"status": "Failed", "error": "Execution timed out"}), 500
        
        status = "Passed" if process.returncode == 0 else "Failed"
        result = {
            "id": str(uuid.uuid4())[:8],
            "testId": test_id,
            "testName": test_data.get('testName'),
            "status": status,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "output": stdout,
            "error": stderr
        }

        # Save to history
        with open(HISTORY_FILE, 'r+') as f:
            history = json.load(f)
            history.insert(0, result) # Newest first
            f.seek(0)
            json.dump(history[:100], f, indent=2) # Keep last 100
            f.truncate()

        log_event(f"Test {test_id} completed: {status}")
        return jsonify(result)

    except Exception as e:
        log_event(f"Error executing test {test_id}: {str(e)}", "ERROR")
        return jsonify({"error": str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    with open(HISTORY_FILE, 'r') as f:
        return jsonify(json.load(f))

@app.route('/api/schedule', methods=['GET', 'POST'])
def manage_schedule():
    if request.method == 'POST':
        data = request.json
        data['id'] = str(uuid.uuid4())[:8]
        with open(SCHEDULE_FILE, 'r+') as f:
            items = json.load(f)
            items.append(data)
            f.seek(0)
            json.dump(items, f, indent=2)
            f.truncate()
        log_event(f"Scheduled test {data.get('testId')} for {data.get('time')}")
        return jsonify(data), 201
    else:
        with open(SCHEDULE_FILE, 'r') as f:
            return jsonify(json.load(f))

@app.route('/api/logs', methods=['GET'])
def get_logs():
    if os.path.exists(LOGS_FILE):
        with open(LOGS_FILE, 'r') as f:
            lines = f.readlines()
            return jsonify(lines[-100:]) # Last 100 lines
    return jsonify([])

if __name__ == '__main__':
    app.run(port=5001, debug=True)
