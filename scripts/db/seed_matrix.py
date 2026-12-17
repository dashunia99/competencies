"""Non-destructive Excel import used by scripts/seed_dev_data.py."""
from pathlib import Path
import pandas as pd
from app.models.base import Stack, Competency, CompetencyBlock

MATRIX_DIR = Path(__file__).resolve().parents[2] / "data" / "competency_matrices"


def seed_excel_matrix(file_path: Path, stack_title: str, *, db):
    frame = pd.read_excel(file_path)
    if len(frame.columns) < 3:
        raise ValueError(f"Expected three matrix columns: {file_path}")
    frame = frame.iloc[1:, :3].copy()
    frame.columns = ["theme", "section", "competency_text"]
    frame["theme"] = frame["theme"].ffill()
    frame["section"] = frame["section"].ffill()
    stack = db.query(Stack).filter_by(name=stack_title).first()
    if stack is None:
        stack = Stack(name=stack_title)
        db.add(stack)
        db.flush()
    imported = 0
    for _, row in frame.iterrows():
        keys = ("theme", "section", "competency_text")
        if any(pd.isna(row[k]) or not str(row[k]).strip() for k in keys):
            continue
        theme_name, section_name, text = (str(row[k]).strip() for k in keys)
        theme = db.query(CompetencyBlock).filter_by(name=theme_name, parent_id=None).first()
        if theme is None:
            theme = CompetencyBlock(name=theme_name)
            db.add(theme)
            db.flush()
        section = db.query(CompetencyBlock).filter_by(name=section_name, parent_id=theme.id).first()
        if section is None:
            section = CompetencyBlock(name=section_name, parent_id=theme.id)
            db.add(section)
            db.flush()
        name = text[:100] + "..." if len(text) > 100 else text
        comp = db.query(Competency).filter_by(stack_id=stack.id, block_id=section.id,
                                             name=name, description=text).first()
        if comp is None:
            db.add(Competency(stack_id=stack.id, block_id=section.id, name=name, description=text))
            db.flush()
        imported += 1
    if not imported:
        raise ValueError(f"No usable competencies in {file_path}")
