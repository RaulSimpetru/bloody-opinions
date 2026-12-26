#!/usr/bin/env python3
# Many agents write at the same time, each to a project of its own, while a window may be open on the same database.
# Usage: many.py PROGRAM DATABASE [agents, 24 if left out]
import json, os, subprocess, sys, threading, time
exe, db = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 24; Q = 5
go = threading.Barrier(N); bad = []; ms = []

def agent(i):
    p = f'agent-{i}'; seen = 0; go.wait()
    for q in range(Q):
        ask = {'project': p, 'key': f'k{q}', 'question': f'Question {q}?', 'options': [{'label': 'A'}, {'label': 'B'}], 'author': p, 'seen': seen}
        if q: ask['after'] = {'key': f'k{q - 1}', 'option': 'A'}
        for command, d in ('ask', ask), ('answer', {'project': p, 'key': f'k{q}', 'yes': ['A'], 'quote': 'a'}):
            t = time.perf_counter()
            r = subprocess.run([exe, command], input=json.dumps(d), capture_output=True, text=True, env={**os.environ, 'OPINIONS_DB': db})
            ms.append((time.perf_counter() - t) * 1000)
            if r.returncode or 'seen:' not in r.stdout: bad.append((p, command, q, r.stdout + r.stderr)); return
            seen = int(r.stdout.split('seen:')[1].split()[0])

T = [threading.Thread(target=agent, args=(i,)) for i in range(N)]
for t in T: t.start()
for t in T: t.join()
ms.sort(); print(f'{len(ms)} of {N * Q * 2} writes, {len(bad)} failed, median {ms[len(ms) // 2]:.0f} ms, slowest {ms[-1]:.0f} ms', *bad[:3], sep='\n')
sys.exit(bool(bad) or len(ms) != N * Q * 2)
