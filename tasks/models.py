from django.db import models
from django.contrib.auth.models import User
from projects.models import Project


class Task(models.Model):

    STATUS_CHOICES = [
        ('To Do', 'To Do'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
    ]

    PRIORITY_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
    ]

    LABEL_CHOICES = [
        ('Bug', 'Bug'),
        ('Feature', 'Feature'),
        ('Urgent', 'Urgent'),
        ('Improvement', 'Improvement'),
        ('Documentation', 'Documentation'),
        ('Testing', 'Testing'),
        ('Backend', 'Backend'),
        ('Frontend', 'Frontend'),
        ('Database', 'Database'),
        ('Design', 'Design'),
        ('Development', 'Development'),
        ('Deployment', 'Deployment'),
        ('Research', 'Research'),
        ('Security', 'Security'),
        ('Maintenance', 'Maintenance'),
        ('Review', 'Review'),
        ('UI', 'UI'),
        ('UX', 'UX'),
        ('API', 'API'),
        ('Performance', 'Performance'),
        ('Meeting', 'Meeting'),
        ('Planning', 'Planning'),
        ('Enhancement', 'Enhancement'),
        ('Support', 'Support'),
        ('Other', 'Other'),
    ]

    title = models.CharField(max_length=200)

    description = models.TextField(
        blank=True
    )

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks'
    )

    assigned_to = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='To Do'
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default='Medium'
    )

    labels = models.JSONField(
        default=list,
        blank=True
    )

    due_date = models.DateField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.title


class TaskComment(models.Model):

    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments'
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    comment = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.comment[:50]