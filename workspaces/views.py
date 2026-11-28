
from django.db.models import Q

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import Workspace, WorkspaceMember
from .serializers import (
    WorkspaceSerializer,
    WorkspaceMemberSerializer
)

from notifications.models import Notification


# List and Create Workspaces
class WorkspaceListCreateView(generics.ListCreateAPIView):
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Workspace.objects.filter(
            Q(owner=self.request.user) |
            Q(members__user=self.request.user)
        ).distinct().prefetch_related(
            'members__user'
        ).order_by('-created_at')

    def perform_create(self, serializer):
        workspace = serializer.save(owner=self.request.user)

        # Automatically add owner as Admin
        WorkspaceMember.objects.get_or_create(
            workspace=workspace,
            user=self.request.user,
            defaults={'role': 'Admin'}
        )


# Retrieve and Update Workspace
class WorkspaceDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Workspace.objects.filter(
            Q(owner=self.request.user) |
            Q(members__user=self.request.user)
        ).distinct().prefetch_related(
            'members__user'
        )

    def perform_update(self, serializer):
        workspace = self.get_object()

        if workspace.owner != self.request.user:
            raise PermissionDenied(
                "Only the workspace owner can update this workspace."
            )

        serializer.save()


# Delete Workspace
class WorkspaceDeleteView(generics.DestroyAPIView):
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Workspace.objects.filter(
            owner=self.request.user
        )


# List and Add Workspace Members
class WorkspaceMemberListCreateView(generics.ListCreateAPIView):
    serializer_class = WorkspaceMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        workspace_id = self.kwargs['workspace_id']

        return WorkspaceMember.objects.filter(
            workspace_id=workspace_id,
            workspace__owner=self.request.user
        ).select_related('user', 'workspace')

    def perform_create(self, serializer):
        workspace = Workspace.objects.filter(
            id=self.kwargs['workspace_id'],
            owner=self.request.user
        ).first()

        if not workspace:
            raise PermissionDenied(
                "You cannot add members to this workspace."
            )

        user = serializer.validated_data['user']

        if WorkspaceMember.objects.filter(
            workspace=workspace,
            user=user
        ).exists():
            raise ValidationError(
                {"user": "This user is already a workspace member."}
            )

        serializer.save(workspace=workspace)

        # Notify the new member
        Notification.objects.create(
            user=user,
            message=f"You have been added to the workspace '{workspace.name}'.",
            notification_type='Workspace Added'
        )


# Update Workspace Member Role
class WorkspaceMemberUpdateView(generics.UpdateAPIView):
    serializer_class = WorkspaceMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkspaceMember.objects.filter(
            workspace__owner=self.request.user
        ).exclude(
            user=self.request.user
        )


# Remove Workspace Member
class WorkspaceMemberDeleteView(generics.DestroyAPIView):
    serializer_class = WorkspaceMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkspaceMember.objects.filter(
            workspace__owner=self.request.user
        ).exclude(
            user=self.request.user
        )
