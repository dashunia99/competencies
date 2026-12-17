# Development database initialization

Run `python -m alembic upgrade head`, then `python scripts/seed_dev_data.py`
from the repository root. `seed_matrix.py` is an internal importer, not a
standalone command. It preserves existing competency IDs and progress.

The application startup synchronizes the configured administrator and the two
fixed E2E accounts. It removes only the explicit legacy test-account allowlist
in `app/core/init_db.py`; unrelated accounts are preserved. E2E passwords must
be supplied through `E2E_EXPERT_PASSWORD` and `E2E_EMPLOYEE_PASSWORD`. Use a
development database for the optional matrix/program seed. See the root README
for configuration details.
