from alembic import op
import sqlalchemy as sa

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("soil_records", sa.Column("laboratory", sa.String(160), nullable=True))
    op.add_column("soil_records", sa.Column("test_method", sa.String(120), nullable=True))
    op.add_column("soil_records", sa.Column("report_reference", sa.String(100), nullable=True))
    op.add_column("soil_records", sa.Column("tested_on", sa.Date(), nullable=True))


def downgrade() -> None:
    op.drop_column("soil_records", "tested_on")
    op.drop_column("soil_records", "report_reference")
    op.drop_column("soil_records", "test_method")
    op.drop_column("soil_records", "laboratory")
