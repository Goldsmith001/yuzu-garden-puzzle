#!/usr/bin/env python3
"""Local launcher for Norimaki Yuzuyu — Garden Puzzle."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, os, threading, webbrowser
ROOT=Path(__file__).resolve().parent
PORT=8765
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def do_GET(self):
        if self.path.rstrip('/') == '/pictures':
            folder=ROOT/'pictures'; allowed={'.jpg','.jpeg','.png','.webp'}
            files=sorted((p.name for p in folder.iterdir() if p.is_file() and p.suffix.lower() in allowed),key=str.casefold)
            payload=json.dumps({'files':files}).encode()
            self.send_response(200); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(payload))); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(payload); return
        return super().do_GET()
    def log_message(self,fmt,*args): pass
if __name__=='__main__':
    os.chdir(ROOT); url=f'http://127.0.0.1:{PORT}/'; server=ThreadingHTTPServer(('127.0.0.1',PORT),Handler)
    print('Yuzuyu Garden Puzzle is running at '+url+'\nKeep this window open; Ctrl+C stops the game.')
    threading.Timer(.8,lambda:webbrowser.open(url)).start()
    try: server.serve_forever()
    except KeyboardInterrupt: print('\nPuzzle server stopped.')
    finally: server.server_close()
