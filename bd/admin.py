from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Utilisateur, Succursale, Commande, Notification, Paiement

# ------------------------------
# Utilisateur Admin
# ------------------------------
class UtilisateurAdmin(BaseUserAdmin):
    model = Utilisateur
    list_display = (
        'id', 'username', 'email', 'numero_tel', 'role', 'privilege', 'etatCompte', 'en_ligne', 'DateCreation'
    )
    list_filter = ('role', 'privilege', 'etatCompte', 'en_ligne')
    search_fields = ('username', 'email', 'numero_tel')
    ordering = ('id',)
    readonly_fields = ('DateCreation', 'derniere_modification', 'heure_derniere_modification')

    fieldsets = (
        (None, {'fields': ('username', 'email', 'password')}),
        ('Informations personnelles', {'fields': ('numero_tel', 'adresse')}),
        ('Permissions', {'fields': ('role', 'privilege', 'etatCompte', 'permission', 'en_ligne')}),
        ('Dates', {'fields': ('DateCreation', 'derniere_modification', 'heure_derniere_modification')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'email', 'numero_tel', 'password1', 'password2', 'role', 'privilege', 'etatCompte')
        }),
    )

# ------------------------------
# Succursale Admin
# ------------------------------
class SuccursaleAdmin(admin.ModelAdmin):
    list_display = ('id', 'nom', 'adresse', 'manager', 'employes', 'statut', 'revenu_mois', 'date_creation', 'derniere_modification')
    list_filter = ('statut',)
    search_fields = ('nom', 'adresse', 'manager__username')
    ordering = ('id',)

# ------------------------------
# Commande Admin
# ------------------------------
class CommandeAdmin(admin.ModelAdmin):
    list_display = ('id', 'client', 'succursale', 'date_depot', 'heure_depot', 'nbre_piece', 'services', 'montant', 'statut', 'date_commande')
    list_filter = ('statut', 'services', 'succursale')
    search_fields = ('client__email',)
    ordering = ('-date_commande',)

# ------------------------------
# Notification Admin
# ------------------------------
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'destinataire', 'message_short', 'lue', 'date_creation')
    list_filter = ('lue',)
    search_fields = ('destinataire__email', 'message')
    ordering = ('-date_creation',)

    def message_short(self, obj):
        return obj.message[:50] + ('...' if len(obj.message) > 50 else '')
    message_short.short_description = 'Message'

# ------------------------------
# Paiement Admin
# ------------------------------
class PaiementAdmin(admin.ModelAdmin):
    list_display = ('id', 'commande', 'client', 'montant', 'statut', 'reference', 'date_paiement')
    list_filter = ('statut',)
    search_fields = ('commande__id', 'client__email', 'reference')
    ordering = ('-date_paiement',)

# ------------------------------
# Enregistrement dans l'admin
# ------------------------------
admin.site.register(Utilisateur, UtilisateurAdmin)
admin.site.register(Succursale, SuccursaleAdmin)
admin.site.register(Commande, CommandeAdmin)
admin.site.register(Notification, NotificationAdmin)
admin.site.register(Paiement, PaiementAdmin)
