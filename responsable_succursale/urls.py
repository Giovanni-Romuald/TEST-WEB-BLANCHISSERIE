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
    path('responsable-surcussale/', views.page_responsable_surcussale,name="responsableSC"),
    path('api/update-order-status/<int:order_id>/', views.update_order_status, name='update_order_status'),
    path('api/cancel-order/<int:order_id>/', views.cancel_order, name='cancel_order'),
]
