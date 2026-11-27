import uuid
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
class Migration(migrations.Migration):
    initial=True
    dependencies=[("organizations","0002_repair_invitation_table")]
    operations=[migrations.CreateModel(name="ResearchRequest",fields=[("id",models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False,serialize=False)),("title",models.CharField(max_length=240)),("objective",models.TextField()),("methodology",models.CharField(max_length=80)),("target_audience",models.TextField()),("geography",models.CharField(max_length=240)),("sample_size",models.PositiveIntegerField()),("incidence_rate",models.PositiveSmallIntegerField(default=50)),("loi_minutes",models.PositiveSmallIntegerField(default=10)),("timeline",models.CharField(blank=True,max_length=240)),("budget_range",models.CharField(blank=True,max_length=120)),("additional_requirements",models.TextField(blank=True)),("status",models.CharField(choices=[("draft","Draft"),("submitted","Submitted"),("feasibility","Feasibility"),("quoted","Quoted"),("accepted","Accepted"),("cancelled","Cancelled")],default="draft",max_length=24)),("created_at",models.DateTimeField(auto_now_add=True)),("updated_at",models.DateTimeField(auto_now=True)),("created_by",models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,related_name="research_requests",to=settings.AUTH_USER_MODEL)),("organization",models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name="research_requests",to="organizations.organization"))])]
