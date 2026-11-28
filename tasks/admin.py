from django.contrib import admin
from .models import Task, TaskComment


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'project',
        'assigned_to',
        'status',
        'priority',
        'due_date',
        'created_at',
    )

    list_filter = ('status', 'priority', 'created_at')

    search_fields = ('title', 'description')


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    list_display = ('id', 'task', 'user', 'created_at')

    search_fields = ('comment', 'user__username', 'task__title')