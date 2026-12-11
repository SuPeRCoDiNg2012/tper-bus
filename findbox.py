import re
d=open('app.min.js',encoding='utf-8').read()
for m in re.finditer(r'(?<!["\w])box(?![\w])', d):
    i=m.start()
    context = d[max(0,i-8):i+25]
    if '.box' not in context and 'box-sizing' not in context and 'box-' not in context:
        print(f'pos {i}: {repr(context)}')
"