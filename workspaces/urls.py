
from django.urls import path

from .views import (
    WorkspaceListCreateView,
    WorkspaceDetailView,
    WorkspaceDeleteView,
    WorkspaceMemberListCreateView,
    WorkspaceMemberUpdateView,
    WorkspaceMemberDeleteView,
)

urlpatterns = [
    # Workspace APIs
    path('', WorkspaceListCreateView.as_view(), name='workspace-list-create'),
    path('<int:pk>/', WorkspaceDetailView.as_view(), name='workspace-detail'),
    path('<int:pk>/delete/', WorkspaceDeleteView.as_view(), name='workspace-delete'),

    # Workspace Member APIs
    path('<int:workspace_id>/members/', WorkspaceMemberListCreateView.as_view(), name='workspace-members'),
    path('members/<int:pk>/', WorkspaceMemberUpdateView.as_view(), name='workspace-member-update'),
    path('members/<int:pk>/delete/', WorkspaceMemberDeleteView.as_view(), name='workspace-member-delete'),
]
