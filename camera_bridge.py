import cv2
from flask import Flask, Response, render_template_string
import argparse
import time
import threading

app = Flask(__name__)

# Argumentos
parser = argparse.ArgumentParser(description='Camera Bridge Fallback')
parser.add_argument('--camera', type=str, default='0', help='ID da câmera ou URL')
parser.add_argument('--port', type=int, default=5000, help='Porta para rodar o bridge')
args = parser.parse_args()

class CameraManager:
    def __init__(self, source):
        self.source = source
        self.cap = None
        self.frame = None
        self.is_running = False
        self.lock = threading.Lock()
        self.thread = None

    def start(self):
        if not self.is_running:
            self.is_running = True
            self.thread = threading.Thread(target=self._run, daemon=True)
            self.thread.start()

    def _run(self):
        camera_source_base = self.source
        if str(camera_source_base).isdigit():
            camera_source_base = int(camera_source_base)
        
        sources_to_try = [camera_source_base]
        if isinstance(camera_source_base, int) and camera_source_base == 0:
            sources_to_try = [0, 1, 2, 3, 4, 5]
            
        while self.is_running:
            if self.cap is None or not self.cap.isOpened():
                for camera_source in sources_to_try:
                    if self.cap and self.cap.isOpened(): break
                    
                    backends = [cv2.CAP_DSHOW, cv2.CAP_MSMF, None] if isinstance(camera_source, int) else [None]
                    for backend in backends:
                        backend_name = "DSHOW" if backend == cv2.CAP_DSHOW else ("MSMF" if backend == cv2.CAP_MSMF else "Default")
                        print(f"Tentando abrir camera {camera_source} via {backend_name}...")
                        try:
                            if backend is not None:
                                self.cap = cv2.VideoCapture(camera_source, backend)
                            else:
                                self.cap = cv2.VideoCapture(camera_source)
                            
                            if self.cap.isOpened():
                                time.sleep(0.5)
                                success, frame = self.cap.read()
                                if success and frame.mean() > 3: # Brilho mínimo reduzido para ser mais tolerante
                                    print(f"Sucesso! Câmera {camera_source} conectada via {backend_name}!")
                                    break
                            if self.cap: self.cap.release()
                            self.cap = None
                        except:
                            if self.cap: self.cap.release()
                            self.cap = None
                
                if self.cap is None:
                    print("Nenhuma câmera ativa encontrada. Verifique as conexões. Tentando novamente...")
                    time.sleep(3)
                    continue

            success, frame = self.cap.read()
            if success:
                # Redimensiona e comprime para JPEG
                frame = cv2.resize(frame, (640, 480))
                ret, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
                if ret:
                    with self.lock:
                        self.frame = buffer.tobytes()
            else:
                print("Erro ao ler frame do dispositivo.")
                self.cap.release()
                self.cap = None
            
            time.sleep(0.03) # ~30 FPS

    def get_frame(self):
        with self.lock:
            return self.frame

    def stop(self):
        self.is_running = False
        if self.cap:
            self.cap.release()

camera_manager = CameraManager(args.camera)

def gen_frames():
    camera_manager.start()
    while True:
        frame = camera_manager.get_frame()
        if frame:
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
        else:
            time.sleep(0.1)
        time.sleep(0.03)

@app.after_request
def add_cors_headers(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

@app.route('/video_feed')
def video_feed():
    return Response(gen_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/')
def index():
    return render_template_string("""
        <html>
          <body style="background: #1a1a1a; color: white; font-family: sans-serif; text-align: center;">
            <h1>SenseBridge Camera Bridge</h1>
            <div style="margin: 20px auto; border: 5px solid #333; display: inline-block;">
                <img src="{{ url_for('video_feed') }}" width="640" style="display: block;">
            </div>
            <p>Use no sistema: <b>http://localhost:{{port}}/video_feed</b></p>
          </body>
        </html>
    """, port=args.port)

if __name__ == '__main__':
    print(f"Iniciando bridge na porta {args.port}...")
    app.run(host='0.0.0.0', port=args.port, threaded=True)
