"""Writes the two plain CVs as Word files, for the job sites that read Word better than PDF. Same facts as the PDFs.

    python cv/word.py <folder>     adds my phone number when CV_PHONE is set, so the folder must be outside this repo

Needs python-docx.
"""
import json, os, subprocess, sys
from pathlib import Path
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt

here = Path(__file__).resolve().parent
folder = Path(sys.argv[1]).resolve()
if folder.is_relative_to(here.parent):
    sys.exit('Word copies must stay outside this repo')
facts = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import * as f from {json.dumps((here / 'facts.mjs').as_uri())}; console.log(JSON.stringify(f))"], capture_output=True, check=True).stdout)
me = facts['me']
phone = os.environ.get('CV_PHONE')


def link(p, name, href):
    a = OxmlElement('w:hyperlink')
    a.set(qn('r:id'), p.part.relate_to(href, RELATIONSHIP_TYPE.HYPERLINK, is_external=True))
    run = p.add_run(name)
    run.underline = True
    a.append(run._r)
    p._p.append(a)


def write(file, cv, size):
    doc = Document()
    page = doc.sections[0]
    page.page_width, page.page_height = Mm(210), Mm(297)
    page.left_margin = page.right_margin = Mm(14)
    page.top_margin = page.bottom_margin = Mm(11)
    doc.core_properties.title, doc.core_properties.author = f"{me['name']}, {cv['title']}", me['name']
    for name in ('Normal', 'Heading 1', 'List Bullet'):
        s = doc.styles[name]
        s.font.name, s.font.size = 'Times New Roman', Pt(size)
        s.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), 'Times New Roman')
        for theme in ('asciiTheme', 'hAnsiTheme'):
            s.element.rPr.rFonts.attrib.pop(qn(f'w:{theme}'), None)
        s.paragraph_format.space_before = s.paragraph_format.space_after = Pt(0)
        s.paragraph_format.line_spacing = 1.0
    head = doc.styles['Heading 1']
    head.font.size, head.font.bold, head.font.color.rgb = Pt(size + 1), True, None
    head.paragraph_format.space_before, head.paragraph_format.space_after = Pt(7), Pt(3)

    def line(*parts, right=None, style=None, centre=False, before=0):
        p = doc.add_paragraph(style=style)
        p.paragraph_format.space_before = Pt(before)
        if centre: p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for part in parts:
            text, look = part if isinstance(part, tuple) else (part, '')
            if look.startswith('http') or look.startswith('mailto'): link(p, text, look)
            else:
                run = p.add_run(text)
                run.bold, run.italic = 'b' in look or None, 'i' in look or None
        if right:
            p.paragraph_format.tab_stops.add_tab_stop(Mm(182), WD_TAB_ALIGNMENT.RIGHT)
            p.add_run('\t' + right)
        return p

    def heading(text):
        edge = OxmlElement('w:pBdr')
        under = OxmlElement('w:bottom')
        for k, v in (('val', 'single'), ('sz', '6'), ('space', '1'), ('color', '000000')): under.set(qn(f'w:{k}'), v)
        edge.append(under)
        doc.add_heading(text, 1)._p.get_or_add_pPr().insert_element_before(edge, 'w:shd', 'w:tabs', 'w:spacing', 'w:ind', 'w:jc', 'w:rPr')

    def links(all):
        out = []
        for name, href in all: out += [' | ', (name, href)]
        return out

    line((me['name'], 'b'), centre=True).runs[0].font.size = Pt(size * 2)
    line((cv['title'], 'b'), centre=True)
    line(' | '.join(x for x in (me['place'], me['open'], phone) if x) + ' | ', (me['email'], 'mailto:' + me['email']), centre=True)
    line(*links(me['links'])[1:], centre=True)
    school = facts['education']
    heading('Education')
    line((school['name'], 'b'), right=school['when'])
    line((school['what'], 'i'))
    line('Coursework: ' + school['study'])
    heading('Technical Skills')
    for s in cv['skills']: line((facts['skills'][s][0] + ': ', 'b'), facts['skills'][s][1])
    heading('Projects')
    if cv.get('note'): line((cv['note'], 'i'))
    for n, (which, count) in enumerate(cv['projects']):
        p = facts['projects'][which]
        line((p['name'], 'b'), ' | ', (p['tech'], 'i'), *links(p['links']), right=p['when'], before=3 if n or cv.get('note') else 0).paragraph_format.keep_with_next = True
        line((p['what'], 'i')).paragraph_format.keep_with_next = True
        for text in p['did'][:count]: line(text, style='List Bullet')
    heading('Training and Problem Solving')
    if cv.get('solved'): line(facts['solved'], style='List Bullet')
    for t in cv['training']:
        name, by, when = facts['training'][t]
        line(f'{name}, {by} ({when})', style='List Bullet')
    doc.save(folder / f'{file}.docx')
    print(folder / f'{file}.docx')


folder.mkdir(parents=True, exist_ok=True)
write('Md_Abdul_Basit_Resume_Software_Engineer', facts['cvs']['softwarePlain'], 11)
write('Md_Abdul_Basit_Resume_Game_Developer', facts['cvs']['gamesPlain'], 11)
write('Md_Abdul_Basit_Resume_Full_Stack_Games', facts['cvs']['fullStackGames'], 10.5)
