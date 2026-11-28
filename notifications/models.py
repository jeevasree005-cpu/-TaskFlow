from django.db import models
from django.contrib.auth.models import User
from tasks.models import Task


class Notification(models.Model):

    NOTIFICATION_TYPES = [
        ('Task Assigned', 'Task Assigned'),
        ('Task Updated', 'Task Updated'),
        ('Comment Added', 'Comment Added'),
        ('Workspace Added', 'Workspace Added'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    message = models.TextField()

    notification_type = models.CharField(
        max_length=30,
        choices=NOTIFICATION_TYPES
    )

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.message