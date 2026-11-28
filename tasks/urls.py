from django.urls import path

from .views import (
    TaskListCreateView,
    TaskUpdateView,
    TaskDeleteView,
    TaskCommentListCreateView,
    TaskStatusUpdateView
)

urlpatterns = [
    path('', TaskListCreateView.as_view(), name='task-list-create'),
    path('<int:pk>/', TaskUpdateView.as_view(), name='task-update'),
    path('<int:pk>/delete/', TaskDeleteView.as_view(), name='task-delete'),
    path('<int:task_id>/comments/', TaskCommentListCreateView.as_view(), name='task-comments'),
    path('<int:pk>/status/', TaskStatusUpdateView.as_view(), name='task-status-update'),
]
