from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'created_by',
        'status',
        'start_date',
        'end_date',
        'created_at',
    )

    list_filter = ('status', 'start_date', 'created_at')

    search_fields = ('name', 'description', 'created_by__username')

    ordering = ('-created_at',)