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
lessons=load('lessons.json')
chapters={(q['subject'],q['topic']) for q in questions}
assert {(subject,topic) for subject,topics in lessons.items() for topic in topics}==chapters
for subject,topic in chapters:
    sections=lessons[subject][topic]
    assert isinstance(sections,list) and len(sections)>=2, (subject,topic)
    for section in sections:
        assert all(isinstance(section[key],str) and section[key].strip() for key in ('heading','text')), (subject,topic)
print(len(chapters),'lessons')
review=load('review.json')
math_subjects={'Arithmetic','Reasoning'}
assert review.keys()==lessons.keys()
for subject,topics in review.items():
    assert topics and topics.keys()<=lessons[subject].keys()
    if subject in math_subjects:
        assert topics.keys()==lessons[subject].keys()
    for topic,entry in topics.items():
        assert entry['takeaway'].strip(), (subject,topic)
        if subject in math_subjects:
            formulas=entry['formulas']
            assert len(formulas)>=2 and all(
                len(pair)==2 and all(isinstance(text,str) and text.strip() for text in pair)
                for pair in formulas
            ), (subject,topic)
print(len(questions),'records;',len({q['topic'] for q in questions}),'topics;',Counter(q['subject'] for q in questions))
