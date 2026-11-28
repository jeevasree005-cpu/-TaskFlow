from django.contrib import admin
from .models import Workspace, WorkspaceMember


@admin.register(Workspace)
class WorkspaceAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'name',
        'owner',
        'created_at',
    )

    search_fields = (
        'name',
        'description',
        'owner__username',
    )

    ordering = ('-created_at',)


@admin.register(WorkspaceMember)
class WorkspaceMemberAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'workspace',
        'user',
        'role',
        'joined_at',
    )

    list_filter = (
        'role',
        'joined_at',
    )

    search_fields = (
        'workspace__name',
        'user__username',
        'user__email',
    )

    ordering = ('-joined_at',)