"""Validate question records and references without third-party dependencies."""
from pathlib import Path
from collections import Counter
import json
base=Path(__file__).parent/'data'
def load(name):
    return json.loads((base/name).read_text())
questions=load('numerical.json')+load('concepts.json')
ids={q['id'] for q in questions}
assert len(questions)==len(ids)==len({q['q'].strip().casefold() for q in questions})
for q in questions:
    assert len(q['options'])==len(set(q['options']))==4
    assert 0<=q['key']<4 and all(q[k] for k in ['source','why','subject','topic','level'])
for p in load('papers.json'):
    assert set(p['ids'])<=ids and len(set(p['ids']))==len(p['ids'])
print(len(questions),'records;',len({q['topic'] for q in questions}),'topics;',Counter(q['subject'] for q in questions))
