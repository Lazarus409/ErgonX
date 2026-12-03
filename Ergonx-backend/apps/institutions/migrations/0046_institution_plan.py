from django.db import migrations, models


def existing_institutions_keep_everything(apps, schema_editor):
    # Organisations created before plans existed keep every module they could use.
    apps.get_model("institutions", "Institution").objects.update(plan="ENTERPRISE")


class Migration(migrations.Migration):
    dependencies = [("institutions", "0045_procurement_module")]

    operations = [
        migrations.AddField(
            model_name="institution",
            name="plan",
            field=models.CharField(
                choices=[("STARTER", "Starter"), ("GROWTH", "Growth"), ("ENTERPRISE", "Enterprise")],
                default="STARTER",
                max_length=12,
            ),
        ),
        migrations.AddField(
            model_name="institution",
            name="plan_updated_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.RunPython(existing_institutions_keep_everything, migrations.RunPython.noop),
    ]
