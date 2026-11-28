
from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import Project
from .serializers import ProjectSerializer
from workspaces.models import Workspace


class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            Q(created_by=self.request.user) |
            Q(workspace__owner=self.request.user) |
            Q(workspace__members__user=self.request.user)
        ).distinct().select_related(
            'workspace',
            'created_by',
            'workspace__owner'
        ).order_by('-created_at')

    def perform_create(self, serializer):
        workspace = serializer.validated_data.get('workspace')

        if not workspace:
            raise PermissionDenied(
                "Please select a workspace."
            )

        is_member = Workspace.objects.filter(
            id=workspace.id
        ).filter(
            Q(owner=self.request.user) |
            Q(members__user=self.request.user)
        ).exists()

        if not is_member:
            raise PermissionDenied(
                "You are not a member of this workspace."
            )

        serializer.save(created_by=self.request.user)


class ProjectUpdateView(generics.UpdateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            Q(created_by=self.request.user) |
            Q(workspace__owner=self.request.user)
        ).distinct().select_related(
            'workspace',
            'created_by'
        )

    def perform_update(self, serializer):
        workspace = serializer.validated_data.get(
            'workspace',
            serializer.instance.workspace
        )

        if not workspace:
            raise PermissionDenied(
                "A project must belong to a workspace."
            )

        is_member = Workspace.objects.filter(
            id=workspace.id
        ).filter(
            Q(owner=self.request.user) |
            Q(members__user=self.request.user)
        ).exists()

        if not is_member:
            raise PermissionDenied(
                "You are not a member of this workspace."
            )

        serializer.save()


class ProjectDeleteView(generics.DestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            Q(created_by=self.request.user) |
            Q(workspace__owner=self.request.user)
        ).distinct()
