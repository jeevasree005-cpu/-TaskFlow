
from django.db.models import Q, Count
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from projects.models import Project
from tasks.models import Task
from notifications.models import Notification


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        today = timezone.localdate()

        # Accessible projects
        projects = Project.objects.filter(
            Q(created_by=user) |
            Q(workspace__owner=user) |
            Q(workspace__members__user=user)
        ).distinct()

        # Accessible tasks
        tasks = Task.objects.filter(
            Q(project__created_by=user) |
            Q(project__workspace__owner=user) |
            Q(project__workspace__members__user=user) |
            Q(assigned_to=user)
        ).distinct()

        notifications = Notification.objects.filter(user=user)

        # Task status statistics
        task_summary = tasks.values('status').annotate(
            count=Count('id', distinct=True)
        ).order_by('status')

        # Task priority statistics
        priority_summary = tasks.values('priority').annotate(
            count=Count('id', distinct=True)
        ).order_by('priority')

        # Project-wise task progress
        project_task_summary = tasks.values(
            'project_id',
            'project__name'
        ).annotate(
            total=Count('id', distinct=True),
            completed=Count(
                'id',
                filter=Q(status='Completed'),
                distinct=True
            )
        )

        progress_lookup = {
            item['project_id']: item
            for item in project_task_summary
        }

        project_progress = []

        for project in projects.values('id', 'name'):
            summary = progress_lookup.get(project['id'], {})

            total = summary.get('total', 0)
            completed = summary.get('completed', 0)

            percentage = (
                round((completed / total) * 100)
                if total > 0 else 0
            )

            project_progress.append({
                'project_id': project['id'],
                'project_name': project['name'],
                'total_tasks': total,
                'completed_tasks': completed,
                'progress': percentage
            })

        # Project completion statistics
        total_projects = projects.count()

        completed_projects = sum(
            1 for item in project_progress
            if item['total_tasks'] > 0
            and item['completed_tasks'] == item['total_tasks']
        )

        active_projects = total_projects - completed_projects

        # Overdue tasks
        overdue_queryset = tasks.filter(
            due_date__lt=today
        ).exclude(
            status='Completed'
        )

        overdue_tasks = list(
            overdue_queryset.values(
                'id',
                'title',
                'due_date',
                'priority',
                'status',
                'project__name',
                'assigned_to__username'
            ).order_by('due_date')
        )

        # Team member task statistics
        team_overview = tasks.filter(
            assigned_to__isnull=False
        ).values(
            'assigned_to_id',
            'assigned_to__username'
        ).annotate(
            total_tasks=Count('id', distinct=True),
            completed_tasks=Count(
                'id',
                filter=Q(status='Completed'),
                distinct=True
            ),
            in_progress_tasks=Count(
                'id',
                filter=Q(status='In Progress'),
                distinct=True
            ),
            todo_tasks=Count(
                'id',
                filter=Q(status='To Do'),
                distinct=True
            )
        ).order_by('-total_tasks')

        # Final dashboard response
        data = {
            # Project overview
            'total_projects': total_projects,
            'active_projects': active_projects,
            'completed_projects': completed_projects,

            # Task overview
            'total_tasks': tasks.count(),

            'assigned_tasks': tasks.filter(
                assigned_to=user
            ).count(),

            'unassigned_tasks': tasks.filter(
                assigned_to__isnull=True
            ).count(),

            'tasks_by_status': list(task_summary),

            # Priority statistics
            'tasks_by_priority': list(priority_summary),

            # Project progress
            'project_progress': project_progress,

            # Overdue tasks
            'overdue_tasks_count': overdue_queryset.count(),
            'overdue_tasks': overdue_tasks,

            # Team overview
            'team_overview': list(team_overview),

            # Notifications
            'total_notifications': notifications.count(),

            'unread_notifications': notifications.filter(
                is_read=False
            ).count()
        }

        return Response(data)
