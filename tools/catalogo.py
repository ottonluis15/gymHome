"""Gera os dados offline da biblioteca a partir da planilha Functional Fitness."""
import json
import posixpath
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

HEADERS = ['Exercise', 'Difficulty Level', 'Target Muscle Group', 'Primary Equipment',
           'Body Region', 'Short Youtube Demonstration', 'In-Depth Youtube Explanation']


def load_catalog(path):
    with ZipFile(path) as book:
        strings = []
        if 'xl/sharedStrings.xml' in book.namelist():
            strings = [''.join(t.text or '' for t in el.findall('.//{*}t'))
                       for el in ET.fromstring(book.read('xl/sharedStrings.xml'))]
        for sheet in book.namelist():
            if not re.fullmatch(r'xl/worksheets/[^/]+\.xml', sheet):
                continue
            xml = ET.fromstring(book.read(sheet))
            rel_file = posixpath.join(posixpath.dirname(sheet), '_rels', posixpath.basename(sheet) + '.rels')
            rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(book.read(rel_file))} if rel_file in book.namelist() else {}
            links = {h.get('ref'): rels.get(next((v for k, v in h.attrib.items() if k.endswith('}id')), ''))
                     for h in xml.findall('.//{*}hyperlink')}
            columns = None
            data = []
            for row in xml.findall('.//{*}sheetData/{*}row'):
                cells = {}
                for c in row.findall('{*}c'):
                    addr = c.get('r')
                    value = c.findtext('{*}v') or ''
                    if c.get('t') == 's':
                        value = strings[int(value)]
                    elif c.get('t') == 'inlineStr':
                        value = ''.join(t.text or '' for t in c.findall('.//{*}t'))
                    cells[re.sub(r'\d+', '', addr)] = (value.strip(), links.get(addr))
                if not columns:
                    keys = {v[0].lower(): k for k, v in cells.items()}
                    if all(h.lower() in keys for h in HEADERS):
                        columns = [keys[h.lower()] for h in HEADERS]
                    continue
                values = [cells.get(col, ('', None)) for col in columns]
                if values[0][0]:
                    data.append([v[0] for v in values[:5]] + [url or value for value, url in values[5:]])
            if columns:
                return data
    raise ValueError('Cabeçalhos do catálogo ausentes.')


if __name__ == '__main__':
    rows = load_catalog(sys.argv[1])
    out = Path(__file__).resolve().parents[1] / 'gymhome-app' / 'catalog-data.js'
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    out.write_text('globalThis.GymHomeCatalogRows = ' + data + '\n', encoding='utf-8')
    print(f'{len(rows)} linhas incorporadas.')
