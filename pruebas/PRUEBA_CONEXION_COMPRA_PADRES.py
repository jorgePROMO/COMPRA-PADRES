"""Prueba local, de solo lectura, del ejecutable API de COMPRA-PADRES.
Python 3, biblioteca estándar. No almacena credenciales ni tokens.
"""
import base64
import hashlib
import hmac
import json
import re
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

SCOPES = [
    'https://www.googleapis.com/auth/script.container.ui',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/spreadsheets.currentonly',
]
EXPECTED = {'ok': True, 'entorno': 'PRUEBA', 'compra': 'B', 'version': 0, 'pendientes': 4, 'carro': 0}

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

OPENER = urllib.request.build_opener(NoRedirect())

def post(url, payload, headers):
    req = urllib.request.Request(url, data=payload, headers=headers, method='POST')
    try:
        with OPENER.open(req, timeout=60) as response:
            return response.status, json.loads(response.read())
    except urllib.error.HTTPError as error:
        # Never print raw API replies; they could contain private information.
        try:
            data = json.loads(error.read())
        except (ValueError, OSError):
            data = {}
        return error.code, data

def select_credentials():
    try:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        try:
            name = filedialog.askopenfilename(title='Selecciona el JSON de OAuth de escritorio', filetypes=[('JSON', '*.json')])
        finally:
            root.destroy()
    except (ImportError, RuntimeError, Exception) as e:
        # Some Python installations do not include a working Tk GUI.
        name = input('Ruta local del archivo JSON: ').strip().strip('"')
    if not name:
        raise ValueError('No seleccionaste un archivo JSON.')
    data = json.loads(Path(name).read_text(encoding='utf-8-sig'))
    cfg = data.get('installed')
    if not isinstance(cfg, dict) or not cfg.get('client_id') or not cfg.get('client_secret'):
        raise ValueError('El JSON debe corresponder al cliente OAuth de escritorio.')
    return cfg

def authorize(cfg):
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode('ascii')).digest()).decode('ascii').rstrip('=')
    state = secrets.token_urlsafe(32)
    received = {}
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass  # Authorization codes must not be logged.
        def do_GET(self):
            parsed = urllib.parse.urlsplit(self.path)
            query = urllib.parse.parse_qs(parsed.query)
            valid = parsed.path == '/' and hmac.compare_digest(query.get('state', [''])[0], state)
            if valid:
                received['code'] = query.get('code', [''])[0]
                received['denied'] = bool(query.get('error')) or not received['code']
            message = 'Autorizacion recibida. Vuelve a la ventana de la prueba.' if valid else 'Solicitud no valida.'
            self.send_response(200 if valid else 400)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.end_headers()
            self.wfile.write(message.encode('utf-8'))
    with HTTPServer(('127.0.0.1', 0), Handler) as server:
        server.timeout = 1
        redirect = 'http://127.0.0.1:%d/' % server.server_port
        args = dict(client_id=cfg['client_id'], redirect_uri=redirect, response_type='code',
                    scope=' '.join(SCOPES), code_challenge=challenge, code_challenge_method='S256',
                    state=state, access_type='online', prompt='select_account consent')
        url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode(args)
        if not webbrowser.open(url):
            raise RuntimeError('No se pudo abrir el navegador.')
        print('Autoriza solo tu cuenta de pruebas en Google. No compartas la URL del navegador.')
        end = time.monotonic() + 300
        while not received and time.monotonic() < end:
            server.handle_request()
    if not received or received.get('denied'):
        raise RuntimeError('Autorizacion cancelada, denegada o no recibida.')
    payload = urllib.parse.urlencode(dict(client_id=cfg['client_id'], client_secret=cfg['client_secret'],
        code=received['code'], code_verifier=verifier, redirect_uri=redirect, grant_type='authorization_code')).encode()
    status, data = post('https://oauth2.googleapis.com/token', payload, {'Content-Type':'application/x-www-form-urlencoded'})
    if status != 200 or not data.get('access_token'):
        raise RuntimeError('Google no concedio el token (HTTP %s).' % status)
    granted = set(data.get('scope', '').split())
    if not set(SCOPES).issubset(granted):
        raise RuntimeError('No se concedieron los tres permisos del script. No se ejecutara la API.')
    return data['access_token']

def main():
    print('=== COMPRA-PADRES: PRUEBA EXTERNA (SOLO LECTURA) ===')
    print('Selecciona el JSON local. No se copiara ni se enviara a terceros.')
    print('El permiso Drive es amplio; esta prueba consulta solo datos ficticios.')
    if input('Confirmas que el ejecutable tiene acceso Solo yo? (SI/NO): ').strip().upper() not in ('SI','SÍ'):
        print('Prueba cancelada. Revisa el acceso en Apps Script.')
        return
    cfg = select_credentials()
    deployment = input('Pega el ID de implementacion (no ID de script): ').strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,250}', deployment):
        raise ValueError('ID de implementacion no valido.')
    url = 'https://script.googleapis.com/v1/scripts/' + deployment + ':run'
    payload = json.dumps({'function':'pruebaConexionRemota','devMode':False}).encode()
    headers = {'Content-Type':'application/json'}
    status, _ = post(url, payload, headers)
    print('Sin token: HTTP', status)
    if status not in (401,403):
        raise RuntimeError('No se obtuvo el rechazo esperado sin token. Revisar antes de continuar.')
    token = authorize(cfg)
    status, data = post(url, payload, {**headers, 'Authorization':'Bearer '+token})
    print('Con token: HTTP', status)
    if status != 200:
        raise RuntimeError('La llamada autorizada no se completo. Revisar API, permisos y proyecto Cloud.')
    if data.get('error') or not data.get('done'):
        raise RuntimeError('Apps Script no devolvio una ejecucion completada. Revisar registro de ejecuciones.')
    result = data.get('response', {}).get('result')
    if result != EXPECTED:
        raise RuntimeError('Respuesta distinta del estado ficticio esperado. No se mostraran datos inesperados.')
    print(json.dumps(result, indent=2, ensure_ascii=False))
    print('RESULTADO: CORRECTO - conexion externa autorizada y lectura ficticia verificadas.')
    print('No se han guardado tokens ni modificado compras. No es una prueba de produccion.')

if __name__ == '__main__':
    try:
        main()
    except (ValueError, RuntimeError) as e:
        # Only messages written by this script should be displayed; JSON parsing can expose local content.
        print('RESULTADO: REVISAR -', str(e) if isinstance(e, RuntimeError) else 'Archivo o dato de entrada invalido.')
    except (OSError, urllib.error.URLError):
        print('RESULTADO: REVISAR - error de archivo o conexion local.')
    except KeyboardInterrupt:
        print('\nPrueba cancelada.')
