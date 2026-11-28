"""initial tables

Revision ID: 202611280001
Revises: 
Create Date: 2026-11-28 00:00:01
"""

from alembic import op
import sqlalchemy as sa


revision = "202611280001"
down_revision = None
branch_labels = None
depends_on = None


property_type_enum = sa.Enum("flat", "plot", "house", "shop", "villa", name="propertytype")
listing_type_enum = sa.Enum("sale", "rent", name="listingtype")
furnishing_type_enum = sa.Enum("unfurnished", "semi", "furnished", name="furnishingtype")
property_status_enum = sa.Enum("available", "sold", "hold", name="propertystatus")


def upgrade() -> None:
    op.create_table(
        "dealers",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("phone", sa.String(length=20), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dealers_id", "dealers", ["id"], unique=False)
    op.create_index("ix_dealers_email", "dealers", ["email"], unique=True)

    op.create_table(
        "properties",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("dealer_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("property_type", property_type_enum, nullable=False),
        sa.Column("listing_type", listing_type_enum, nullable=False),
        sa.Column("price", sa.Numeric(12, 2), nullable=False),
        sa.Column("negotiable", sa.Boolean(), nullable=False),
        sa.Column("area_sqft", sa.Float(), nullable=False),
        sa.Column("length", sa.Float(), nullable=True),
        sa.Column("width", sa.Float(), nullable=True),
        sa.Column("facing", sa.String(length=30), nullable=True),
        sa.Column("bedrooms", sa.Integer(), nullable=True),
        sa.Column("bathrooms", sa.Integer(), nullable=True),
        sa.Column("floor", sa.Integer(), nullable=True),
        sa.Column("parking", sa.Boolean(), nullable=False),
        sa.Column("furnishing", furnishing_type_enum, nullable=False),
        sa.Column("city", sa.String(length=80), nullable=False),
        sa.Column("locality", sa.String(length=120), nullable=False),
        sa.Column("full_address", sa.String(length=300), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("amenities", sa.JSON(), nullable=False),
        sa.Column("images", sa.JSON(), nullable=False),
        sa.Column("status", property_status_enum, nullable=False),
        sa.Column("contact_name", sa.String(length=120), nullable=False),
        sa.Column("contact_number", sa.String(length=15), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["dealer_id"], ["dealers.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_properties_id", "properties", ["id"], unique=False)
    op.create_index("ix_properties_city", "properties", ["city"], unique=False)
    op.create_index("ix_properties_locality", "properties", ["locality"], unique=False)
    op.create_index("ix_properties_property_type", "properties", ["property_type"], unique=False)
    op.create_index("ix_properties_listing_type", "properties", ["listing_type"], unique=False)
    op.create_index("ix_properties_price", "properties", ["price"], unique=False)
    op.create_index("ix_properties_status", "properties", ["status"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_properties_status", table_name="properties")
    op.drop_index("ix_properties_price", table_name="properties")
    op.drop_index("ix_properties_listing_type", table_name="properties")
    op.drop_index("ix_properties_property_type", table_name="properties")
    op.drop_index("ix_properties_locality", table_name="properties")
    op.drop_index("ix_properties_city", table_name="properties")
    op.drop_index("ix_properties_id", table_name="properties")
    op.drop_table("properties")

    op.drop_index("ix_dealers_email", table_name="dealers")
    op.drop_index("ix_dealers_id", table_name="dealers")
    op.drop_table("dealers")

    property_status_enum.drop(op.get_bind(), checkfirst=True)
    furnishing_type_enum.drop(op.get_bind(), checkfirst=True)
    listing_type_enum.drop(op.get_bind(), checkfirst=True)
    property_type_enum.drop(op.get_bind(), checkfirst=True)
