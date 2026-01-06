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
    path('page-comptable/', views.page_comptable,name="pageComptable"),
    path('payment/validate/<int:payment_id>/', views.validate_payment, name='validate_payment'),
    path('payment/reject/<int:payment_id>/', views.reject_payment, name='reject_payment'),
        # si tu implémentes reject_payment
    path('payments/export/', views.export_payments_csv_c, name='export_payments_csv_c'),
    path('comptable/export/', views.export_comptable_csv, name='export_comptable_csv'),
    path('comptable/ajax-data/', views.ajax_comptable_data, name='ajax_comptable_data'),




]
