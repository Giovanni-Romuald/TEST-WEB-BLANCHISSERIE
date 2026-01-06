from django.db import models
from django.contrib.auth.models import AbstractUser
from datetime import datetime
from django.utils.timezone import now
from django.contrib.auth import get_user_model
from django.conf import settings


class Utilisateur(AbstractUser):
    """Modèle utilisateur personnalisé pour le projet blanchisserie"""

    # Choix pour état et privilèges
    ETAT_COMPTE_CHOICES = [
        ('A', 'Active'),
        ('D', 'Desactive'),
    ]

    PRIVILEGE_UTILISATEUR_CHOICES = [
        ('AD', 'Administrateur principal'),
        ('RS', 'Responsable de succursale'),
        ('CO', 'Comptable'),
        ('PP', 'Personnel de production'),
        ('SC', 'Service client'),
        ('CL', 'Client'),
        ('AS', 'SuperAdministrateur'),
    ]

    ROLE_CHOICES = [
        ('Admin', 'Administrateur principal'),
        ('Responsable', 'Responsable de succursale'),
        ('Comptable', 'Comptable'),
        ('Production', 'Personnel de production'),
        ('ServiceClient', 'Service client'),
        ('Client', 'Client'),
        ('SuperAdmin', 'SuperAdministrateur'),
    ]

    # Champs principaux
    username = models.CharField(max_length=150)
    email = models.EmailField(unique=True, max_length=100)
    adresse = models.CharField(max_length=100, blank=True, null=True)
    numero_tel = models.CharField(max_length=20)

    # Contrôle et suivi
    etatCompte = models.CharField(max_length=1, choices=ETAT_COMPTE_CHOICES, default='A')
    DateCreation = models.DateTimeField(default=datetime.now)
    privilege = models.CharField(max_length=2, choices=PRIVILEGE_UTILISATEUR_CHOICES, default='CL')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    permission = models.CharField(max_length=100, null=True, blank=True)
    en_ligne = models.BooleanField(default=False)
    derniere_modification = models.DateTimeField(null=True, blank=True)
    heure_derniere_modification = models.DateTimeField(null=True, blank=True)

    # Login avec email
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "numero_tel"]

    def __str__(self):
        return f"{self.username} ({self.email})"
    



Utilisateur = get_user_model()  # ton modèle personnalisé Utilisateur

class Succursale(models.Model):
    """Modèle représentant une succursale"""

    STATUT_CHOICES = [
        ('A', 'Active'),
        ('I', 'Inactive'),
    ]

    nom = models.CharField(max_length=100, unique=True)
    adresse = models.CharField(max_length=255)

    # Manager obligatoire : doit avoir le privilège RS
    manager = models.ForeignKey(
        Utilisateur,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={'privilege': 'RS'},  # <-- filtre uniquement les RS
        related_name='succursales_manager'
    )

    employes = models.PositiveIntegerField(default=0)
    statut = models.CharField(max_length=1, choices=STATUT_CHOICES, default='A')
    revenu_mois = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    date_creation = models.DateTimeField(default=now)
    derniere_modification = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nom} ({self.get_statut_display()})"



class Commande(models.Model):
    SERVICES_CHOICES = [
        ('LAV', 'Lavage'),
        ('REP', 'Repassage'),
        ('EXP', 'Express'),
        ('SPEC', 'Nettoyage Spécial'),
    ]

    STATUT_CHOICES = [
        ('RECU', 'Received'),
        ('ATTENTE_RECEPTION', 'Waiting for reception'),  # <-- nouveau statut
        ('EN_COURS', 'In progress'),
        ('TERMINE', 'Completed'),
        ('LIVRE', 'Delivered'),
    ]

    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    succursale = models.ForeignKey('Succursale', on_delete=models.CASCADE)
    date_depot = models.DateField()
    heure_depot = models.TimeField()
    nbre_piece = models.PositiveIntegerField(null=True)
    services = models.CharField(max_length=50)   # "LAV,REP,EXP"
    montant = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    date_commande = models.DateTimeField(auto_now_add=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='ATTENTE_RECEPTION')

    def __str__(self):
        return f"CMD-{self.id} | {self.client.email} | {self.statut}"

    



class Notification(models.Model):
    """
    Notification envoyée à un utilisateur.
    """
    destinataire = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    message = models.TextField()
    date_creation = models.DateTimeField(default=now)
    lue = models.BooleanField(default=False)  # True si le client a lu la notification

    def __str__(self):
        return f"Notification pour {self.destinataire.username} - {self.message[:30]}"
    



class Paiement(models.Model):

    PAYMENT_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('PAID', 'Paid'),
        ('FAILED', 'Failed'),
        ('REFUNDED', 'Refunded'),
    ]

    commande = models.OneToOneField(
        'Commande',
        on_delete=models.CASCADE,
        related_name='paiement'
    )

    client = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    montant = models.DecimalField(max_digits=10, decimal_places=2)

    statut = models.CharField(
        max_length=15,
        choices=PAYMENT_STATUS_CHOICES,
        default='PENDING'
    )

    reference = models.CharField(max_length=100, blank=True, null=True)

    date_paiement = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"PAY-{self.id} | CMD-{self.commande.id} | {self.statut}"



