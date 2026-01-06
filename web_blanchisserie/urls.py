from django.contrib import admin
from django.urls import path, include
from django.conf.urls import handler400, handler403, handler404, handler500
from django.views.generic import TemplateView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Apps principales
    path('administrateur/', include('administrateur_principal.urls')),
    path('responsable-succursale/', include('responsable_succursale.urls')),
    path('comptable/', include('comptable.urls')),
    path('personnel-production/', include('personnel_production.urls')),
    path('service-client/', include('service_client.urls')),
    path('client/', include('client.urls')),
    path('auth/', include('authentification.urls')),
    path('bd/', include('bd.urls')),
    path('', include('visiteur.urls'))
]

handler400 = 'authentification.views.handler400'
handler403 = 'authentification.views.handler403'
handler404 = 'authentification.views.handler404'
handler500 = 'authentification.views.handler500'
