from django.shortcuts import get_object_or_404, render,redirect

from bd.models import Notification, Paiement, Utilisateur,Succursale

from django.utils.timezone import now

from django.contrib import messages

from django.db.models import Q

import csv

from django.contrib.auth import get_user_model

from django.http import HttpResponse, HttpResponseForbidden

from django.contrib.auth.decorators import login_required




# Create your views here.
@login_required(login_url="login_user")
def page_admin(request):
    user = request.user

    # ----- Vérification du privilège -----
    if user.privilege != "AD":
        return HttpResponseForbidden(render(request, "403.html"))

    # ----- FILTRAGE UTILISATEURS -----
    query = request.GET.get('q', '')
    managers = Utilisateur.objects.filter(privilege='RS', etatCompte='A')

    if query:
        utilisateurs = Utilisateur.objects.filter(
            Q(username__icontains=query) |
            Q(email__icontains=query) |
            Q(adresse__icontains=query)
        ).order_by('id')
    else:
        utilisateurs = Utilisateur.objects.all().order_by('id')
        nbre_utilisateur = Utilisateur.objects.all().count()

    # ----- FILTRAGE SUCCURSALES -----
    branch_query = request.GET.get('branch_q', '')
    if branch_query:
        succursales = Succursale.objects.filter(
            nom__icontains=branch_query
        ).order_by('id')
    else:
        succursales = Succursale.objects.all().order_by('id')

    # ----- FILTRAGE PAIEMENTS -----
    payment_query = request.GET.get('payment_q', '')
    if payment_query:
        paiements = Paiement.objects.filter(
            Q(commande__id__icontains=payment_query) |
            Q(client__username__icontains=payment_query) |
            Q(client__email__icontains=payment_query)
        ).order_by('-date_paiement')
    else:
        paiements = Paiement.objects.all().order_by('-date_paiement')

    # ----- NOTIFICATIONS -----
    notifications = Notification.objects.all().order_by('-date_creation')
    notifications_unread_count = notifications.filter(lue=False).count()


    # ----- CONTEXTE POUR LE TEMPLATE -----
    context = {
        'utilisateurs': utilisateurs,
        'query': query,
        'succursales': succursales,
        'branch_query': branch_query,
        'managers': managers,
        'paiements': paiements,
        'notifications': notifications,
        "notifications_unread_count": notifications_unread_count,
        "nbre_user":nbre_utilisateur

    }

    return render(request, 'pageAdmin/admin.html', context)

#@login_required(login_url="login_user")
def creer_utilisateur(request):
    if request.method == 'POST':
        # Récupération des données du formulaire
        username = request.POST.get('username')
        email = request.POST.get('email')
        numero_tel = request.POST.get('numero_tel')
        adresse = request.POST.get('adresse', '')
        role = request.POST.get('role')
        privilege = request.POST.get('privilege')
        etatCompte = request.POST.get('etatCompte', 'A')



        # Vérification si l'email ou le numéro existe déjà
        if Utilisateur.objects.filter(email=email).exists():
            messages.error(request, "Cet email est déjà utilisé.")
            return redirect('page_admin')
        if Utilisateur.objects.filter(numero_tel=numero_tel).exists():
            messages.error(request, "Ce numéro de téléphone est déjà utilisé.")
            return redirect('page_admin')

        # Création de l'utilisateur
        utilisateur = Utilisateur(
            username=username,
            email=email,
            numero_tel=numero_tel,
            adresse=adresse,
            role=role,
            privilege=privilege,
            etatCompte=etatCompte,
            DateCreation=now()
        )

        # Définir un mot de passe par défaut (à changer ensuite)
        utilisateur.set_password('esoft2026')
        utilisateur.save()

        messages.success(request, "L'utilisateur a été créé avec succès.")
        return redirect('page_admin')

    return render(request, 'pageAdmin/admin.html')



def toggle_lock_utilisateur(request, user_id):
    if request.method == "POST":
        user = get_object_or_404(Utilisateur, id=user_id)
        user.etatCompte = 'D' if user.etatCompte == 'A' else 'A'
        user.save()
        messages.success(request, f"Utilisateur {'désactivé' if user.etatCompte == 'D' else 'activé'} avec succès")
    return redirect('page_admin')

def delete_utilisateur(request, user_id):
    if request.method == "POST":
        user = get_object_or_404(Utilisateur, id=user_id)
        user.delete()
        messages.success(request, "Utilisateur supprimé avec succès")
    return redirect('page_admin')



def export_utilisateurs(request):
    # Création de la réponse CSV
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="utilisateurs.csv"'

    writer = csv.writer(response)
    # Entêtes
    writer.writerow(['ID', 'Nom', 'Email', 'Rôle', 'Succursale', 'Statut', 'Dernière Connexion'])

    utilisateurs = Utilisateur.objects.all().order_by('id')
    for user in utilisateurs:
        writer.writerow([
            f"#EMP-{user.id:03d}",
            user.username,
            user.email,
            user.get_role_display(),
            user.adresse or "Non défini",
            "Actif" if user.etatCompte == 'A' else "Désactivé",
            user.last_login.strftime("%d/%m/%Y %H:%M") if user.last_login else "Jamais"
        ])

    return response



@login_required
def export_succursales(request):
    succursales = Succursale.objects.all().order_by('id')  # récupère toutes les succursales

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="succursales.csv"'

    writer = csv.writer(response)
    # Entête CSV
    writer.writerow(['ID', 'Nom', 'Adresse', 'Manager', 'Employés', 'Statut', 'Revenu (Mois)'])

    for s in succursales:
        writer.writerow([
            f"#BR-{s.id:03d}",
            s.nom,
            s.adresse,
            s.manager.username if s.manager else "Not defined",
            s.employes,
            s.get_statut_display(),
            f"€{s.revenu_mois:,.2f}"
        ])

    return response


def create_surcussale(request):
    if request.method == 'POST':
        nom = request.POST.get('nom')
        adresse = request.POST.get('adresse')
        manager_id = request.POST.get('manager')
        employes = request.POST.get('employes') or 0
        statut = request.POST.get('statut') or 'A'
        revenu_mois = request.POST.get('revenu_mois') or 0

        manager = None
        if manager_id:
            manager = get_object_or_404(Utilisateur, id=manager_id, privilege='RS')

        Succursale.objects.create(
            nom=nom,
            adresse=adresse,
            manager=manager,
            employes=employes,
            statut=statut,
            revenu_mois=revenu_mois
        )

        messages.success(request, f"La succursale « {nom} » a été créée avec succès.")
        return redirect('page_admin')

    return redirect('page_admin')


def delete_branch(request, branch_id):
    succursale = get_object_or_404(Succursale, id=branch_id)
    if request.method == 'POST':
        succursale.delete()
        messages.success(request, "Succursale supprimée avec succès !")
    return redirect('page_admin')



@login_required(login_url="login_user")
def export_paiements_csv(request):
    # Vérification que l'utilisateur est admin
    if request.user.privilege != "AD":
        return HttpResponse("Forbidden", status=403)

    # On peut filtrer si un paramètre est passé
    payment_query = request.GET.get('payment_q', '')
    paiements = Paiement.objects.select_related('commande', 'client', 'commande__succursale').all().order_by('-date_paiement')

    if payment_query:
        paiements = paiements.filter(
            Q(commande__id__icontains=payment_query) |
            Q(client__username__icontains=payment_query) |
            Q(client__email__icontains=payment_query)
        )

    # Création de la réponse CSV
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="paiements.csv"'

    writer = csv.writer(response)
    # En-têtes
    writer.writerow(['Invoice #', 'Branch', 'Customer', 'Amount (€)', 'Status', 'Payment Date'])

    # Lignes
    for p in paiements:
        writer.writerow([
            f"INV-{p.id+1000}",  # Exemple de numérotation
            p.commande.succursale.nom if p.commande.succursale else "N/A",
            p.client.username,
            f"{p.montant:.2f}",
            p.get_statut_display(),
            p.date_paiement.strftime("%d/%m/%Y"),
        ])

    return response



User = get_user_model()

@login_required(login_url="login_user")
def envoyer_notification(request):
    # Vérifie que l'utilisateur est admin
    if request.user.privilege not in ['AD', 'AS']:
        messages.error(request, "You do not have permission to send notifications.")
        return redirect('page_admin')  # ou une autre page

    if request.method == "POST":
        message_text = request.POST.get('message')
        privilege_filter = request.POST.get('privilege')  # peut être 'ALL' ou un rôle spécifique

        if not message_text:
            messages.error(request, "Message cannot be empty.")
            return redirect('envoyer_notification')

        # Sélection des destinataires
        if privilege_filter == "ALL":
            utilisateurs = User.objects.all()
        else:
            utilisateurs = User.objects.filter(privilege=privilege_filter)

        # Création des notifications
        for u in utilisateurs:
            Notification.objects.create(
                destinataire=u,
                message=f"{message_text} — Administration ESOFT"
            )

        messages.success(request, f"Notification sent to {utilisateurs.count()} user(s).")
        return redirect('page_admin')

    # GET → affiche le formulaire
    PRIVILEGE_CHOICES = [
        ('ALL', 'All Users'),
        ('AD', 'Administrators'),
        ('RS', 'Branch Managers'),
        ('CO', 'Accountants'),
        ('SC', 'Customer Service'),
        ('CL', 'Clients'),
    ]

    return render(request, 'pageAdmin/envoyer_notification.html', {'privileges': PRIVILEGE_CHOICES})