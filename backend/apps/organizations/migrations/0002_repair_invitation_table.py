from django.db import migrations


def repair_invitation_table(apps, schema_editor):
    """Create Invitation table only if it is absent from this database."""
    Invitation = apps.get_model("organizations", "Invitation")
    table_name = Invitation._meta.db_table
    existing = set(schema_editor.connection.introspection.table_names())
    if table_name not in existing:
        schema_editor.create_model(Invitation)


def noop_reverse(apps, schema_editor):
    # Intentionally do not drop the table: it may contain real invitation data.
    pass


class Migration(migrations.Migration):
    dependencies = [("organizations", "0001_initial")]
    operations = [migrations.RunPython(repair_invitation_table, noop_reverse)]
