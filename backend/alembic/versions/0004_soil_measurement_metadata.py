from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    columns = [
        ("nitrogen_unit", sa.String(24)),
        ("nitrogen_method", sa.String(120)),
        ("phosphorus_unit", sa.String(24)),
        ("phosphorus_method", sa.String(120)),
        ("potassium_unit", sa.String(24)),
        ("potassium_method", sa.String(120)),
        ("electrical_conductivity", sa.Numeric(10, 3)),
        ("ec_unit", sa.String(24)),
        ("ec_method", sa.String(120)),
    ]
    for name, column_type in columns:
        op.add_column("soil_records", sa.Column(name, column_type, nullable=True))


def downgrade() -> None:
    for name in (
        "ec_method",
        "ec_unit",
        "electrical_conductivity",
        "potassium_method",
        "potassium_unit",
        "phosphorus_method",
        "phosphorus_unit",
        "nitrogen_method",
        "nitrogen_unit",
    ):
        op.drop_column("soil_records", name)
