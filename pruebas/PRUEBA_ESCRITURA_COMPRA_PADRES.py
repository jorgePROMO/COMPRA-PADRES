"""Ensayo remoto aislado. Requiere el cliente de lectura anterior en la misma carpeta."""
import json
import re
import secrets
from concurrent.futures import ThreadPoolExecutor
import urllib.error
try:
    import PRUEBA_CONEXION_COMPRA_PADRES as oauth
except ImportError:
    print('Falta PRUEBA_CONEXION_COMPRA_PADRES.py en esta misma carpeta (Descargas).')
    raise SystemExit(1)


def ensayar(call):
    run = secrets.token_hex(16)
    n = 0
    def check(nombre, ok):
        nonlocal n
        if not ok:
            raise RuntimeError('No superada: ' + nombre)
        n += 1
        print(f'{n:02d} OK - {nombre}', flush=True)
    def estado():
        return call('apiEstadoPrueba', [run])
    def op(i, compra, tipo, cantidad, version, sim=''):
        return call('apiOperacionPrueba', [run, i, compra, tipo, cantidad, version, sim])
    def foto(s, compra, version, pendientes, carro, ops, cierres):
        return (s['compra'], s['version'], s['pendientes'], s['carro'], len(s['operaciones']), len(s['historial'])) == (compra, version, pendientes, carro, ops, cierres)
    call('apiIniciarPrueba', [run])
    check('Inicio aislado', foto(estado(), 'A', 0, 0, 0, 0, 0))
    with ThreadPoolExecutor(max_workers=2) as ex:
        a = ex.submit(op, 'a', 'A', 'SUMAR', 2, 0)
        b = ex.submit(op, 'b', 'A', 'SUMAR', 3, 0)
        a, b = a.result(), b.result()
    overlap = a['llegada'] < b['fin'] and b['llegada'] < a['fin']
    check('Incrementos externos sin perdida', a['codigo'] == b['codigo'] == 'OK' and foto(estado(), 'A', 2, 5, 0, 2, 0))
    check('Reintento sin duplicado', op('a', 'A', 'SUMAR', 2, 0)['reintento'] is True and foto(estado(), 'A', 2, 5, 0, 2, 0))
    check('ID reutilizado con otros datos', op('a', 'A', 'SUMAR', 9, 0)['codigo'] == 'ID_REUTILIZADO')
    check('Version antigua rechazada', op('vieja', 'A', 'RECOGER', 2, 1)['codigo'] == 'VERSION_OBSOLETA' and foto(estado(), 'A', 2, 5, 0, 2, 0))
    check('Recogida parcial', op('recoger', 'A', 'RECOGER', 2, 2)['codigo'] == 'OK' and foto(estado(), 'A', 3, 3, 2, 3, 0))
    check('Lote invalido sin efectos parciales', op('fallo', 'A', 'SUMAR', 4, 3, 'INVALIDO')['codigo'] == 'LOTE_RECHAZADO' and foto(estado(), 'A', 3, 3, 2, 3, 0))
    perdida = False
    try:
        op('perdida', 'A', 'SUMAR', 1, 3, 'PERDIDA')
    except RuntimeError as e:
        perdida = str(e) == 'RESPUESTA_PERDIDA_SIMULADA'
    check('Respuesta perdida simulada', perdida and foto(estado(), 'A', 4, 4, 2, 4, 0))
    check('Recuperacion del reintento', op('perdida', 'A', 'SUMAR', 1, 3)['reintento'] is True and foto(estado(), 'A', 4, 4, 2, 4, 0))
    check('Cierre y nueva compra atomicos', op('cerrar', 'A', 'CERRAR', 0, 4)['codigo'] == 'OK' and foto(estado(), 'B', 0, 4, 0, 5, 1) and estado()['historial'] == [['A', 2, 5]])
    check('Cierre repetido sin duplicados', op('cerrar', 'A', 'CERRAR', 0, 4)['reintento'] is True and foto(estado(), 'B', 0, 4, 0, 5, 1))
    check('Edicion tardia no cambia nueva compra', op('tardia', 'A', 'SUMAR', 1, 4)['codigo'] == 'COMPRA_OBSOLETA' and foto(estado(), 'B', 0, 4, 0, 5, 1))
    call('apiIniciarPrueba', [run])
    s = estado()
    check('Reintento de inicio conserva estado', foto(s, 'B', 0, 4, 0, 5, 1) and set(s['operaciones']) == {'a','b','recoger','perdida','cerrar'})
    print('Solapamiento observado:', str(overlap).lower())
    print('Estado final:', json.dumps(s, ensure_ascii=False))
    print(f'RESULTADO: CORRECTO - {n}/13 comprobaciones de escritura remota.' if overlap else f'RESULTADO: {n}/13 correctas - solapamiento no observado.')
    return n, overlap


def main():
    print('=== COMPRA-PADRES: ESCRITURA EXTERNA FICTICIA ===')
    if input('Confirmas acceso Solo yo y nueva version de la API? (SI/NO): ').strip().upper() not in ('SI','SÍ'):
        return
    cfg = oauth.select_credentials()
    deployment = input('Pega el ID de implementacion de Apps Script: ').strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,250}', deployment):
        raise ValueError('ID invalido')
    url = 'https://script.googleapis.com/v1/scripts/' + deployment + ':run'
    def request(fn, args, token=None):
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        return oauth.post(url, json.dumps({'function': fn, 'parameters': args, 'devMode': False}).encode(), headers)
    status, _ = request('apiEstadoPrueba', ['0'*32])
    print('Sin token: HTTP', status)
    if status not in (401,403):
        raise RuntimeError('No se obtuvo rechazo sin token.')
    token = oauth.authorize(cfg)
    def call(fn, args):
        status, data = request(fn, args, token)
        if status != 200:
            raise RuntimeError('HTTP %s en %s' % (status, fn))
        if data.get('error'):
            details = data['error'].get('details', [])
            if any('RESPUESTA_PERDIDA_SIMULADA' in str(x.get('errorMessage','')) for x in details if isinstance(x,dict)):
                raise RuntimeError('RESPUESTA_PERDIDA_SIMULADA')
            raise RuntimeError('Error de Apps Script en ' + fn + '. Revisa el registro de ejecuciones.')
        if not data.get('done'):
            raise RuntimeError('Ejecucion no completada: ' + fn)
        result = data.get('response', {}).get('result')
        if not isinstance(result, dict):
            raise RuntimeError('Respuesta invalida: ' + fn)
        return result
    ensayar(call)
    print('Solo datos ficticios. No se han guardado tokens.')

if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError):
        print('RESULTADO: REVISAR - datos o respuesta inesperados.')
    except RuntimeError as e:
        print('RESULTADO: REVISAR -', str(e))
    except (OSError, urllib.error.URLError):
        print('RESULTADO: REVISAR - error local o de conexion.')
    except KeyboardInterrupt:
        print('Prueba cancelada.')
