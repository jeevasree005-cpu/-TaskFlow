
from rest_framework import serializers
from .models import Workspace, WorkspaceMember


class WorkspaceMemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    class Meta:
        model = WorkspaceMember
        fields = [
            'id',
            'workspace',
            'user',
            'username',
            'email',
            'role',
            'joined_at'
        ]
        read_only_fields = ['joined_at']


class WorkspaceSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(
        source='owner.username',
        read_only=True
    )

    members = WorkspaceMemberSerializer(
        many=True,
        read_only=True
    )

    member_count = serializers.SerializerMethodField()

    def get_member_count(self, obj):
        return obj.members.count()

    class Meta:
        model = Workspace
        fields = [
            'id',
            'name',
            'description',
            'owner',
            'owner_name',
            'members',
            'member_count',
            'created_at'
        ]
        read_only_fields = [
            'owner',
            'created_at',
            'members'
        ]
