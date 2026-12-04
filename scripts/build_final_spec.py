from __future__ import annotations

import re
from pathlib import Path
from urllib.parse import unquote

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "最終系統規格書.md"
OUTPUT = ROOT / "docs" / "AI個人財務規劃助理_最終系統規格書.docx"
INLINE_TOKEN = re.compile(r"(\*\*.+?\*\*|`.+?`)")
IMAGE_LINE = re.compile(r"!\[(.*?)\]\((.*?)\)")


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=85, start=95, bottom=85, end=95) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def prevent_row_split(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    cant_split = OxmlElement("w:cantSplit")
    tr_pr.append(cant_split)


def configure_font(run, *, size=10, bold=None, color=None, name="Aptos") -> None:
    run.font.name = name
    run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    r_pr = run._element.get_or_add_rPr()
    r_fonts = r_pr.rFonts
    if r_fonts is None:
        r_fonts = OxmlElement("w:rFonts")
        r_pr.insert(0, r_fonts)
    r_fonts.set(qn("w:eastAsia"), "Microsoft JhengHei")


def add_inline(paragraph, text: str, *, base_size=10, color=None) -> None:
    for part in INLINE_TOKEN.split(text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            configure_font(run, size=base_size, bold=True, color=color)
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            configure_font(run, size=max(8, base_size - 0.5), name="Consolas", color="3D4963")
        else:
            run = paragraph.add_run(part)
            configure_font(run, size=base_size, color=color)


def parse_table_row(line: str) -> list[str]:
    return [part.strip() for part in line.strip().strip("|").split("|")]


def is_table_separator(line: str) -> bool:
    cells = parse_table_row(line)
    return bool(cells) and all(re.fullmatch(r":?-{3,}:?", cell.replace(" ", "")) for cell in cells)


def column_widths(count: int, usable_width: float) -> list[float]:
    layouts = {
        2: [1.8, 5.25],
        3: [1.9, 1.45, 3.7],
        4: [0.58, 2.55, 0.62, 3.30],
    }
    widths = layouts.get(count, [usable_width / count] * count)
    scale = usable_width / sum(widths)
    return [width * scale for width in widths]


def add_markdown_table(doc: Document, lines: list[str], usable_width: float) -> None:
    data = [parse_table_row(line) for line in lines if not is_table_separator(line)]
    if not data:
        return
    cols = max(len(row) for row in data)
    table = doc.add_table(rows=1, cols=cols)
    table.style = "Table Grid"
    table.autofit = False
    table.alignment = WD_ALIGN_PARAGRAPH.LEFT
    widths = column_widths(cols, usable_width)
    for row_index, row_data in enumerate(data):
        row = table.rows[0] if row_index == 0 else table.add_row()
        prevent_row_split(row)
        if row_index == 0:
            set_repeat_table_header(row)
        for col_index in range(cols):
            cell = row.cells[col_index]
            cell.width = Inches(widths[col_index])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER if row_index == 0 else WD_CELL_VERTICAL_ALIGNMENT.TOP
            set_cell_margins(cell)
            cell.text = ""
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            paragraph.paragraph_format.line_spacing = 1.05
            value = row_data[col_index] if col_index < len(row_data) else ""
            add_inline(paragraph, value, base_size=8.3, color="FFFFFF" if row_index == 0 else "28334B")
            if row_index == 0:
                set_cell_shading(cell, "5147A8")
                for run in paragraph.runs:
                    run.bold = True
            elif row_index % 2 == 0:
                set_cell_shading(cell, "F4F5FA")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def add_page_field(paragraph) -> None:
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    run = OxmlElement("w:r")
    text = OxmlElement("w:t")
    text.text = "1"
    run.append(text)
    field.append(run)
    paragraph._p.append(field)


def set_style_font(style, size, color, bold=False) -> None:
    style.font.name = "Aptos"
    style.font.size = Pt(size)
    style.font.bold = bold
    style.font.color.rgb = RGBColor.from_string(color)
    r_pr = style.element.get_or_add_rPr()
    r_fonts = r_pr.rFonts
    if r_fonts is None:
        r_fonts = OxmlElement("w:rFonts")
        r_pr.insert(0, r_fonts)
    r_fonts.set(qn("w:eastAsia"), "Microsoft JhengHei")


def build() -> None:
    source_lines = SOURCE.read_text(encoding="utf-8").splitlines()
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = Inches(0.62)
    section.bottom_margin = Inches(0.62)
    section.left_margin = Inches(0.58)
    section.right_margin = Inches(0.58)
    usable_width = 8.27 - 0.58 - 0.58

    styles = doc.styles
    set_style_font(styles["Normal"], 10, "303A52")
    styles["Normal"].paragraph_format.space_after = Pt(5)
    styles["Normal"].paragraph_format.line_spacing = 1.1
    set_style_font(styles["Title"], 23, "282D55", True)
    styles["Title"].paragraph_format.space_after = Pt(8)
    for border in styles["Title"].element.xpath("./w:pPr/w:pBdr/w:bottom"):
        border.set(qn("w:val"), "nil")
    set_style_font(styles["Heading 1"], 15, "5147A8", True)
    styles["Heading 1"].paragraph_format.space_before = Pt(13)
    styles["Heading 1"].paragraph_format.space_after = Pt(5)
    styles["Heading 1"].paragraph_format.keep_with_next = True
    set_style_font(styles["Heading 2"], 11.5, "287D83", True)
    styles["Heading 2"].paragraph_format.space_before = Pt(9)
    styles["Heading 2"].paragraph_format.space_after = Pt(4)
    styles["Heading 2"].paragraph_format.keep_with_next = True
    set_style_font(styles["Heading 3"], 10.5, "5147A8", True)
    styles["Heading 3"].paragraph_format.space_before = Pt(7)
    styles["Heading 3"].paragraph_format.keep_with_next = True

    doc.core_properties.title = "AI個人財務規劃助理 最終系統規格書"
    doc.core_properties.subject = "大學生智慧財務管理系統"
    doc.core_properties.author = "AI個人財務規劃助理專案"

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.LEFT
    footer.paragraph_format.space_before = Pt(0)
    footer.paragraph_format.space_after = Pt(0)
    label = footer.add_run("AI個人財務規劃助理｜最終系統規格書　　")
    configure_font(label, size=8, color="8C91A2")
    add_page_field(footer)

    i = 0
    in_code = False
    code_lines: list[str] = []
    while i < len(source_lines):
        line = source_lines[i]
        if line.startswith("```"):
            if in_code:
                paragraph = doc.add_paragraph()
                paragraph.paragraph_format.left_indent = Inches(0.15)
                paragraph.paragraph_format.space_after = Pt(7)
                run = paragraph.add_run("\n".join(code_lines))
                configure_font(run, size=8.5, name="Consolas", color="39435B")
                code_lines = []
                in_code = False
            else:
                in_code = True
            i += 1
            continue
        if in_code:
            code_lines.append(line)
            i += 1
            continue
        if not line.strip():
            i += 1
            continue
        image_match = IMAGE_LINE.fullmatch(line.strip())
        if image_match:
            image_path = (SOURCE.parent / unquote(image_match.group(2))).resolve()
            if image_path.exists():
                paragraph = doc.add_paragraph()
                paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
                paragraph.paragraph_format.space_before = Pt(4)
                paragraph.paragraph_format.space_after = Pt(8)
                paragraph.add_run().add_picture(str(image_path), width=Inches(min(6.7, usable_width - 0.3)))
                caption = doc.add_paragraph()
                caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
                caption.paragraph_format.space_after = Pt(6)
                configure_font(caption.add_run(image_match.group(1)), size=8, color="8C91A2")
            i += 1
            continue
        if line.startswith("|"):
            table_lines = []
            while i < len(source_lines) and source_lines[i].strip().startswith("|"):
                table_lines.append(source_lines[i].strip())
                i += 1
            add_markdown_table(doc, table_lines, usable_width)
            continue
        heading = re.match(r"^(#{1,3})\s+(.+)$", line)
        if heading:
            level = len(heading.group(1))
            paragraph = doc.add_paragraph(style="Title" if level == 1 else f"Heading {level}")
            add_inline(paragraph, heading.group(2), base_size=23 if level == 1 else (15 if level == 2 else 11.5), color="282D55" if level == 1 else None)
            i += 1
            continue
        if line.startswith("- "):
            paragraph = doc.add_paragraph(style="List Bullet")
            paragraph.paragraph_format.left_indent = Inches(0.25)
            paragraph.paragraph_format.first_line_indent = Inches(-0.13)
            add_inline(paragraph, line[2:], base_size=9.5)
            i += 1
            continue
        ordered = re.match(r"^(\d+)\.\s+(.+)$", line)
        if ordered:
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Inches(0.28)
            paragraph.paragraph_format.first_line_indent = Inches(-0.28)
            marker = paragraph.add_run(f"{ordered.group(1)}. ")
            configure_font(marker, size=9.5, bold=True, color="5147A8")
            add_inline(paragraph, ordered.group(2), base_size=9.5)
            i += 1
            continue
        paragraph = doc.add_paragraph()
        add_inline(paragraph, line, base_size=9.5)
        i += 1

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
