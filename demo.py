#!/usr/bin/env python3
# Plays a made-up project into a window of its own, with a database of its own.
# Usage: demo.py [seconds between steps, 2.2 if left out] [the program, if it isn't the Mac app in build/]
import json, os, subprocess, sys, tempfile, time
WAIT = float(sys.argv[1]) if len(sys.argv) > 1 else 2.2
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build/Bloody Opinions.app')
EXE = sys.argv[2] if len(sys.argv) > 2 else APP + '/Contents/MacOS/opinions'
db = os.path.join(tempfile.mkdtemp(prefix='opinions-demo-'), 'demo.db'); seen = 0

def run(command, **d):
    global seen
    r = subprocess.run([EXE, command], input=json.dumps(d), text=True, capture_output=True, env={**os.environ, 'OPINIONS_DB': db})
    if r.returncode: sys.exit(r.stderr)
    if 'seen: ' in r.stdout: seen = int(r.stdout.split('seen: ')[1])

def step(key, question, options, yes, quote, after=None):
    link = {'after': dict(zip(('key', 'option'), after))} if after else {}
    run('ask', project='bakery', key=key, question=question, options=[{'label': o} for o in options], author='claude, web shop', seen=seen, **link); time.sleep(WAIT)
    if yes: run('answer', project='bakery', key=key, yes=[yes], quote=quote); print(question, '=>', yes, flush=True); time.sleep(WAIT)

run('projects')
if len(sys.argv) > 2: subprocess.Popen([EXE], env={**os.environ, 'OPINIONS_DB': db})
else: subprocess.run(['open', '-n', '--env', 'OPINIONS_DB=' + db, APP], check=True)
time.sleep(3)
step('sell', 'Where do people order?', ['Web shop', 'By phone', 'Only at the counter'], 'Web shop', 'online, nobody calls anymore')
subprocess.run([EXE, 'group', 'bakery', 'shops'], env={**os.environ, 'OPINIONS_DB': db}, check=True, capture_output=True)
step('pay', 'When do they pay?', ['When they order', 'When they collect'], 'When they order', 'upfront. too many no-shows', ('sell', 'Web shop'))
step('store', 'Where are the orders kept?', ['SQLite', 'A cloud database', 'A spreadsheet'], 'SQLite', 'sqlite, keep it simple', ('sell', 'Web shop'))
step('refund', 'What if someone cancels?', ['Money back', 'A voucher'], 'Money back', 'just give it back', ('pay', 'When they order'))
step('backup', 'How often are the orders backed up?', ['Each night', 'Each hour'], None, None, ('store', 'SQLite'))
