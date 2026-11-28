
from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):

    task_title = serializers.CharField(
        source='task.title',
        read_only=True
    )

    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ['user', 'created_at']
