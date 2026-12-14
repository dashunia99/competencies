# Development database initialization

Run `python -m alembic upgrade head`, then `python scripts/seed_dev_data.py`
from the repository root. `seed_matrix.py` is an internal importer, not a
standalone command. It preserves existing competency IDs and progress.

The seed reconciles only the seven documented demo accounts, including their
passwords, roles, stacks, grades and expert assignments. Other accounts are
preserved. Use a development database. See the root README for credentials.
