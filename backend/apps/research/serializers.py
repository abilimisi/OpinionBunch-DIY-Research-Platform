from rest_framework import serializers
from .models import ResearchRequest
class ResearchRequestSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source="organization.name", read_only=True)
    created_by_email = serializers.EmailField(source="created_by.email", read_only=True)
    class Meta:
        model = ResearchRequest
        fields = ["id","organization","organization_name","created_by","created_by_email","title","objective","methodology","target_audience","geography","sample_size","incidence_rate","loi_minutes","timeline","budget_range","additional_requirements","status","created_at","updated_at"]
        read_only_fields = ["id","created_by","status","created_at","updated_at"]
    def validate_sample_size(self,v):
        if not 1 <= v <= 1000000: raise serializers.ValidationError("Sample size must be between 1 and 1,000,000.")
        return v
    def validate_incidence_rate(self,v):
        if not 1 <= v <= 100: raise serializers.ValidationError("Incidence rate must be 1–100%.")
        return v
    def validate_loi_minutes(self,v):
        if not 1 <= v <= 240: raise serializers.ValidationError("LOI must be between 1 and 240 minutes.")
        return v
