"""Import the owner's workbook without Excel dependencies or formula execution."""
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
FIELDS = {
    'Class': 'className', 'Subject': 'subject', 'Chapter (as on site)': 'chapter',
    'Questions': 'expectedCount', 'Action': 'action', 'Main keyword': 'keyword',
    'Title': 'title', 'Meta description': 'description', 'H1': 'heading',
    'New URL': 'path', 'Related keywords': 'relatedKeywords', 'Notes': 'notes',
    'Page': 'page', 'Finding': 'finding',
    'Evidence (Google India autocomplete, 12 Dec 2026)': 'evidence',
    'What to do on Learnium': 'recommendation',
}


def read_sheet(archive, number, strings):
    root = ET.fromstring(archive.read(f'xl/worksheets/sheet{number}.xml'))
    headers, result = {}, []
    for row in root.findall('.//s:sheetData/s:row', NS):
        cells = {}
        for cell in row.findall('s:c', NS):
            column = ''.join(c for c in cell.attrib['r'] if c.isalpha())
            value = cell.find('s:v', NS)
            text = value.text if value is not None else ''
            if cell.get('t') == 's':
                text = strings[int(text)]
            elif cell.get('t') == 'inlineStr':
                text = ''.join(cell.find('s:is', NS).itertext())
            if text:
                cells[column] = text
        if row.attrib['r'] == '1':
            headers = cells
        elif cells:
            record = {FIELDS[headers[col]]: value for col, value in cells.items()
                      if headers.get(col) in FIELDS}
            if 'expectedCount' in record:
                record['expectedCount'] = int(float(record['expectedCount']))
            result.append(record)
    return result


def main():
    source = Path(sys.argv[1])
    target = Path(__file__).resolve().parents[1] / 'frontend/src/content/keyword-map.json'
    with zipfile.ZipFile(source) as archive:
        strings = []
        if 'xl/sharedStrings.xml' in archive.namelist():
            strings = [''.join(x.itertext()) for x in
                       ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si', NS)]
        data = {'source': source.name, 'chapters': read_sheet(archive, 1, strings),
                'hubs': read_sheet(archive, 2, strings), 'research': read_sheet(archive, 3, strings)}
    assert len(data['chapters']) == 49, 'Unexpected workbook chapter rows; review before importing'
    paths = [r['path'] for r in data['chapters'] if r['action'] == 'Index']
    assert len(paths) == len(set(paths)) == 40, 'Invalid approved chapter URLs'
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Imported {len(data["chapters"])} chapter decisions and {len(data["hubs"])} hub decisions.')


if __name__ == '__main__':
    main()
