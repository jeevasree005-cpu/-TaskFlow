
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from .models import Task, TaskComment
from .serializers import TaskSerializer, TaskCommentSerializer

from workspaces.models import WorkspaceMember
from notifications.models import Notification


def get_accessible_tasks(user):
    return Task.objects.filter(
        Q(project__created_by=user) |
        Q(project__workspace__owner=user) |
        Q(project__workspace__members__user=user) |
        Q(assigned_to=user)
    ).distinct()


def can_manage_task(user, task):
    project = task.project

    return (
        project.created_by_id == user.id
        or (
            project.workspace is not None
            and project.workspace.owner_id == user.id
        )
    )


# Get and Create Tasks
class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return get_accessible_tasks(
            self.request.user
        ).select_related(
            'project',
            'project__workspace',
            'assigned_to'
        ).order_by('-created_at')

    def perform_create(self, serializer):
        task = serializer.save()

        if task.assigned_to and task.assigned_to != self.request.user:
            Notification.objects.create(
                user=task.assigned_to,
                task=task,
                message=f"You have been assigned a new task: {task.title}",
                notification_type='Task Assigned'
            )


# Update Task
class TaskUpdateView(generics.UpdateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return get_accessible_tasks(
            self.request.user
        ).select_related(
            'project',
            'project__workspace',
            'assigned_to'
        )

    def update(self, request, *args, **kwargs):
        task = self.get_object()

        if not can_manage_task(request.user, task):
            raise PermissionDenied(
                "Only the project creator or workspace owner can edit this task."
            )

        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        task = self.get_object()

        if not can_manage_task(request.user, task):
            raise PermissionDenied(
                "Only the project creator or workspace owner can edit this task."
            )

        return super().partial_update(request, *args, **kwargs)

    def perform_update(self, serializer):
        old_assignee_id = serializer.instance.assigned_to_id
        task = serializer.save()

        if task.assigned_to and old_assignee_id != task.assigned_to.id:
            if task.assigned_to != self.request.user:
                Notification.objects.create(
                    user=task.assigned_to,
                    task=task,
                    message=f"You have been assigned a new task: {task.title}",
                    notification_type='Task Assigned'
                )


# Delete Task
class TaskDeleteView(generics.DestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return get_accessible_tasks(
            self.request.user
        )

    def destroy(self, request, *args, **kwargs):
        task = self.get_object()

        if not can_manage_task(request.user, task):
            raise PermissionDenied(
                "Only the project creator or workspace owner can delete this task."
            )

        return super().destroy(request, *args, **kwargs)


# Get and Create Task Comments
class TaskCommentListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskCommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return TaskComment.objects.filter(
            task__in=get_accessible_tasks(self.request.user),
            task_id=self.kwargs['task_id']
        ).select_related(
            'user',
            'task'
        ).order_by('created_at')

    def perform_create(self, serializer):
        task = get_object_or_404(
            get_accessible_tasks(self.request.user),
            pk=self.kwargs['task_id']
        )

        serializer.save(
            user=self.request.user,
            task=task
        )

        # Notify project creator
        recipients = set()

        owner = task.project.created_by
        assignee = task.assigned_to
        commenter = self.request.user

        if owner != commenter:
            recipients.add(owner)

        if assignee and assignee != commenter:
            recipients.add(assignee)

        if task.project.workspace:
            workspace_owner = task.project.workspace.owner

            if workspace_owner != commenter:
                recipients.add(workspace_owner)

        for recipient in recipients:
            Notification.objects.create(
                user=recipient,
                task=task,
                message=f"{commenter.username} commented on '{task.title}'",
                notification_type='Comment Added'
            )


# Update Task Status
class TaskStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        task = get_object_or_404(
            get_accessible_tasks(request.user),
            pk=pk
        )

        new_status = request.data.get('status')

        valid_statuses = [
            choice[0] for choice in Task.STATUS_CHOICES
        ]

        if new_status not in valid_statuses:
            return Response(
                {"error": "Invalid task status"},
                status=status.HTTP_400_BAD_REQUEST
            )

        old_status = task.status
        task.status = new_status
        task.save(update_fields=['status'])

        if old_status != new_status:
            recipients = set()

            project_creator = task.project.created_by
            assignee = task.assigned_to

            if project_creator != request.user:
                recipients.add(project_creator)

            if assignee and assignee != request.user:
                recipients.add(assignee)

            if task.project.workspace:
                workspace_owner = task.project.workspace.owner

                if workspace_owner != request.user:
                    recipients.add(workspace_owner)

            for recipient in recipients:
                Notification.objects.create(
                    user=recipient,
                    task=task,
                    message=(
                        f"{request.user.username} updated "
                        f"'{task.title}' to {new_status}"
                    ),
                    notification_type='Task Updated'
                )

        return Response(
            TaskSerializer(
                task,
                context={'request': request}
            ).data,
            status=status.HTTP_200_OK
        )
