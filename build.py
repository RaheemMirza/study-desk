"""Rebuild the original worked numerical drills. Stable IDs preserve history."""
from pathlib import Path
import json, random, math
from fractions import Fraction as F
root=Path(__file__).parent/'data'
bank=[]
def add(topic,question,answer,unit,steps,check):
    assert F(answer)==check
    rng=random.Random(question)
    choices={answer}
    while len(choices)<4:
        choices.add(abs(answer+rng.choice([-1,1])*rng.randint(1,max(4,answer//4))))
    options=sorted(choices); rng.shuffle(options)
    bank.append(dict(id=f'n{len(bank)+1}',subject='Reasoning' if topic in ['Ranking','Directions','Series'] else 'Arithmetic',topic=topic,q=question,options=[f'{v} {unit}'.strip() for v in options],key=options.index(answer),why=steps,source='Original worked problem. Independently checked with exact arithmetic.',level='Moderate' if topic in ['Work rates','Successive changes','Trains','Mixtures','Weighted mean'] else 'Easy'))
for k in range(2,42):
    a=5*k
    add('Percentages',f'After a 20% reduction a bag costs ₹{8*a}. What was its marked price?',10*a,'₹',f'The selling price is 80% of the marked price. Divide {8*a} by 0.8 to recover ₹{10*a}. Adding 20% to the reduced price uses the wrong base.',F(8*a)*100/80)
    add('Successive changes',f'A stock of {100*k} units rises by 20%, then falls by 25%. How many units remain?',90*k,'units',f'After the increase there are {120*k} units. The fall is one quarter of this new amount, leaving {90*k}.',F(100*k)*120*75/10000)
    add('Profit and loss',f'A shop sells a set for ₹{12*a} at 20% profit on cost. Find its profit.',2*a,'₹',f'Cost is {12*a} ÷ 1.2 = {10*a}. Subtract cost from receipts to get ₹{2*a}.',12*a-F(12*a)*100/120)
    add('Work rates',f'A finishes a job in {3*k} days and B in {6*k} days. How long together at constant rates?',2*k,'days',f'In {6*k} days A could finish two jobs and B one. Together they complete three jobs in that time, so one takes {2*k} days.',1/(F(1,3*k)+F(1,6*k)))
    add('Trains',f'A train {10*k} m long passes a {5*k} m platform at 54 km/h. How long from entry to clearance?',k,'s',f'The rear must clear the far end. Distance = {10*k} + {5*k} m. Divide by 54 × 5/18 = 15 m/s.',F(15*k)/(54*F(5,18)))
    add('Mixtures',f'A vessel contains {5*k} L of milk and water in a 3:2 ratio. How much water makes the ratio 1:1?',k,'L',f'Milk stays at {3*k} L. Water starts at {2*k} L and must reach {3*k} L. Add the difference.',F(5*k)*3/5-F(5*k)*2/5)
    add('Weighted mean',f'{2*k} students average 40 marks and {k} average 70. How many total marks above an overall average of 45 did they earn?',15*k,'marks',f'Total = {2*k} × 40 + {k} × 70 = {150*k}. The comparison total is {3*k} × 45 = {135*k}. Subtract.',2*k*40+k*70-3*k*45)
    add('LCM',f'Two bells ring every {4*k} s and {6*k} s. They ring together now. When will they next coincide?',12*k,'s',f'The first common multiple is three times {4*k} and twice {6*k}, or {12*k} seconds.',math.lcm(4*k,6*k))
    add('Simple interest',f'Find the simple interest on ₹{100*k} at 8% per annum for 3 years.',24*k,'₹',f'Each year earns ₹{8*k} on the original principal. Three equal annual amounts total ₹{24*k}.',F(100*k)*8*3/100)
    add('Mensuration',f'A rectangular field is {3*k} m by {2*k} m. A 1 m wide path runs inside its boundary. Find the path area.',10*k-4,'m²',f'Subtract the inner rectangle ({3*k-2} × {2*k-2}) from the outer ({3*k} × {2*k}). Each dimension loses 2 m.',3*k*2*k-(3*k-2)*(2*k-2))
    add('Ranking',f'A runner ranks {k} from the front and {2*k} from the back with no ties. How many finished?',3*k-1,'runners',f'Add both ranks and subtract the runner counted twice: {k} + {2*k} − 1.',(k-1)+1+(2*k-1))
    add('Directions',f'A walker moves {3*k} m east, {6*k} m north and {2*k} m south. Find the straight-line distance from the start.',5*k,'m',f'Net displacement is {3*k} m east and {4*k} m north. These form a scaled 3–4–5 right triangle.',math.isqrt((3*k)**2+(6*k-2*k)**2))
    add('Series',f'The differences increase by 2 each time. What follows {k}, {k+3}, {k+8}, {k+15}?',k+24,'',f'The steps are +3, +5 and +7. Add the next odd step, 9, to {k+15}.',k+3+5+7+9)
(root/'numerical.json').write_text(json.dumps(bank,ensure_ascii=False))
