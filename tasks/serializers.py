
from rest_framework import serializers

from .models import Task, TaskComment
from workspaces.models import WorkspaceMember


class TaskSerializer(serializers.ModelSerializer):

    project_name = serializers.CharField(
        source='project.name',
        read_only=True
    )

    assigned_username = serializers.CharField(
        source='assigned_to.username',
        read_only=True
    )

    can_manage = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = '__all__'
        read_only_fields = ['created_at', 'can_manage']

    def get_can_manage(self, obj):
        request = self.context.get('request')

        if not request or not request.user.is_authenticated:
            return False

        user = request.user
        project = obj.project

        return (
            project.created_by_id == user.id
            or (
                project.workspace is not None
                and project.workspace.owner_id == user.id
            )
        )

    def validate_labels(self, labels):
        if not isinstance(labels, list):
            raise serializers.ValidationError(
                "Labels must be a list."
            )

        valid_labels = [
            choice[0] for choice in Task.LABEL_CHOICES
        ]

        invalid_labels = [
            label for label in labels
            if label not in valid_labels
        ]

        if invalid_labels:
            raise serializers.ValidationError(
                f"Invalid labels: {', '.join(invalid_labels)}"
            )

        return list(dict.fromkeys(labels))

    def validate_project(self, project):
        request = self.context.get('request')

        if not request:
            return project

        user = request.user

        if project.created_by_id == user.id:
            return project

        if project.workspace:
            is_member = (
                project.workspace.owner_id == user.id
                or WorkspaceMember.objects.filter(
                    workspace=project.workspace,
                    user=user
                ).exists()
            )

            if is_member:
                return project

        raise serializers.ValidationError(
            "You are not a member of this project's workspace."
        )

    def validate_assigned_to(self, user):
        if user and not user.is_active:
            raise serializers.ValidationError(
                "This user account is inactive."
            )

        return user

    def validate(self, attrs):
        attrs = super().validate(attrs)

        project = attrs.get(
            'project',
            self.instance.project if self.instance else None
        )

        assigned_to = attrs.get(
            'assigned_to',
            self.instance.assigned_to if self.instance else None
        )

        # Check assignment only when project or assignee changes.
        # Status-only updates should not fail because of old membership.
        assignment_changed = (
            'assigned_to' in attrs or 'project' in attrs
        )

        if (
            assignment_changed
            and project
            and project.workspace
            and assigned_to
        ):
            workspace = project.workspace

            is_workspace_member = (
                workspace.owner_id == assigned_to.id
                or WorkspaceMember.objects.filter(
                    workspace=workspace,
                    user=assigned_to
                ).exists()
            )

            if not is_workspace_member:
                raise serializers.ValidationError({
                    'assigned_to': (
                        "You can assign tasks only to workspace members."
                    )
                })

        return attrs


class TaskCommentSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = TaskComment
        fields = '__all__'
        read_only_fields = ['user', 'task', 'created_at']
