"""
URL configuration for web_blanchisserie project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from .import views

urlpatterns = [
    path('page-admin-ESOFT-web/', views.page_admin,name="page_admin"),
    path('nouveau-utilisateur-ESOFT/', views.creer_utilisateur, name='creer_utilisateur'),
    path('admin/toggle_lock/<int:user_id>/', views.toggle_lock_utilisateur, name='toggle_lock_utilisateur'),
    path('admin/delete/<int:user_id>/', views.delete_utilisateur, name='delete_utilisateur'),
    path('admin/export/', views.export_utilisateurs, name='export_utilisateurs'),
    path('branches/export/', views.export_succursales, name='export_succursales'),
    path('surcussale/create/', views.create_surcussale, name='create_surcussale'),
    path('branches/delete/<int:branch_id>/', views.delete_branch, name='delete_surcussale'),
    path('admin/paiements/export/', views.export_paiements_csv, name='export_paiements_csv'),
    path('admin/notifications/envoyer/', views.envoyer_notification, name='envoyer_notification'),







]
