from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, render,redirect
from django.contrib import messages
from django.utils.timezone import now
from bd.models import Notification, Paiement, Succursale, Commande,Utilisateur # Assure-toi que tu as un modèle Commande
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.utils.timezone import now, timedelta


@login_required(login_url="login_user")
def homeClient(request):
    user = request.user

    # Security gate
    if user.privilege != "CL":
        return HttpResponseForbidden(render(request, "403.html"))

    succursales = Succursale.objects.all()

    # -----------------------------
    # Commandes du client
    # -----------------------------
    commandes = Commande.objects.filter(client=user).order_by('-date_commande')

    active_orders = commandes.filter(statut__in=['RECU', 'EN_COURS']).count()
    pending_orders = commandes.filter(statut='RECU').count()

    today = now().date()
    last_week = today - timedelta(days=7)

    active_last_week = commandes.filter(
        statut__in=['RECU', 'EN_COURS'],
        date_commande__gte=last_week
    ).count()
    trend_active = active_orders - active_last_week

    pending_last_week = commandes.filter(
        statut='RECU',
        date_commande__gte=last_week
    ).count()
    trend_pending = pending_orders - pending_last_week

    # -----------------------------
    # Étapes de suivi
    # -----------------------------
    STATUT_LABELS = {
        'RECU': 'Received',
        'EN_COURS': 'In progress',
        'TERMINE': 'Completed',
        'LIVRE': 'Delivered',
    }

    STATUT_ICONS = {
        'RECU': 'fa-check',
        'EN_COURS': 'fa-spinner',
        'TERMINE': 'fa-check-double',
        'LIVRE': 'fa-truck',
    }

    commandes_data = []
    for cmd in commandes:
        steps = []
        for statut in ['RECU', 'EN_COURS', 'TERMINE', 'LIVRE']:
            steps.append({
                "label": STATUT_LABELS[statut],
                "icon": STATUT_ICONS[statut],
                "active": statut == cmd.statut,
                "date": cmd.date_commande if statut == 'RECU' else None
            })

        commandes_data.append({
            "commande": cmd,
            "steps": steps,
        })

    # -----------------------------
    # Paiements
    # -----------------------------
    invoices = Paiement.objects.filter(client=user)\
        .select_related('commande')\
        .order_by('-date_paiement')

    # -----------------------------
    # Notifications
    # -----------------------------
    notifications = user.notifications.all().order_by('-date_creation')
    notifications_unread_count = notifications.filter(lue=False).count()  # 🔥 Nombre de notifications non lues

    active_orders_count = commandes.filter(client = request.user).count()


    context = {
        "succursales": succursales,
        "commandes_data": commandes_data,
        "active_orders": active_orders,
        "trend_active": trend_active,
        "pending_orders": pending_orders,
        "trend_pending": trend_pending,
        "notifications": notifications,
        "notifications_unread_count": notifications_unread_count,  # 🔥 On passe ça au template
        "invoices": invoices,
        "active_orders_count": active_orders_count,

    }

    return render(request, 'pageClient/homeClient.html', context)



Utilisateur = get_user_model()
SERVICE_PRICES = {
    "LAV": 15,
    "REP": 12,
    "EXP": 25,
    "SPEC": 30,
}
@login_required(login_url="login_user")
def nouvelle_commande(request):
    succursales = Succursale.objects.filter(statut='A')

    if request.method == "POST":
        succursale_id = request.POST.get("succursale")
        date_depot = request.POST.get("date_depot")
        heure_depot = request.POST.get("heure_depot")
        services = request.POST.getlist("services")
        nombre_pieces = request.POST.get("nombre_pieces")  # <-- récupère le nombre de pièces

        # Validation des champs
        if not succursale_id or not date_depot or not heure_depot or not services or not nombre_pieces:
            messages.error(request, "Please fill in all fields and select at least one service.")
            return redirect("homeClient")

        try:
            nombre_pieces = int(nombre_pieces)
            if nombre_pieces < 1:
                raise ValueError
        except ValueError:
            messages.error(request, "Number of items must be a positive integer.")
            return redirect("homeClient")

        try:
            succ = Succursale.objects.get(id=succursale_id, statut='A')
        except Succursale.DoesNotExist:
            messages.error(request, "Invalid branch selected.")
            return redirect("homeClient")

        # Calcul du total
        total = 0
        for s in services:
            if s not in SERVICE_PRICES:
                messages.error(request, "Invalid service detected.")
                return redirect("homeClient")
            total += SERVICE_PRICES[s]

        # Multiplie par le nombre de pièces
        total *= nombre_pieces

        # Création de la commande
        cmd = Commande.objects.create(
            succursale=succ,
            client=request.user,
            date_depot=date_depot,
            heure_depot=heure_depot,
            services=",".join(services),
            montant=total,
            date_commande=now(),
            nbre_piece=nombre_pieces  # <-- champ ajouté dans le modèle Commande
        )

        # Enregistrement du paiement
        Paiement.objects.create(
            commande=cmd,
            client=request.user,
            montant=total,
            statut='PENDING'
        )

        # Notification pour le client
        Notification.objects.create(
            destinataire=request.user,
            message=f"Your order #{cmd.id} has been successfully placed. Total: €{total:.2f}"
        )

        messages.success(request, f"Order successfully placed. Total: €{total:.2f}")
        return redirect("homeClient")

    return render(request, "pageClient/homeClient.html", {"succursales": succursales})


@login_required(login_url="login_user")
def edit_profile(request):
    user = request.user  # connected user

    # Internal function to redirect according to privilege
    def redirect_by_privilege(user):
        mapping = {
            'AD': 'page_admin',
            'RS': 'responsableSC',
            'CO': 'pageComptable',
            'PP': 'personnel_production',
            'SC': 'service_client',
            'CL': 'homeClient',
            'AS': 'homeSuperAdmin',
        }
        return redirect(mapping.get(user.privilege, 'homeClient'))

    if request.method == "POST":
        # Get form data
        name = request.POST.get("name", "").strip()
        email = request.POST.get("email", "").strip()
        phone = request.POST.get("phone", "").strip()
        address = request.POST.get("address", "").strip()

        # Check for unique email (excluding current user)
        if Utilisateur.objects.exclude(pk=user.pk).filter(email=email).exists():
            messages.error(request, "This email is already in use.")
            return redirect_by_privilege(user)

        # Check for unique phone number (excluding current user)
        if Utilisateur.objects.exclude(pk=user.pk).filter(numero_tel=phone).exists():
            messages.error(request, "This phone number is already in use.")
            return redirect_by_privilege(user)

        # Update name fields
        if " " in name:
            parts = name.split(" ", 1)
            user.username = parts[0]
            user.prenom = parts[1] if len(parts) > 1 else ""
        else:
            user.username = name
            user.prenom = ""

        user.email = email
        user.numero_tel = phone
        user.adresse = address

        # Update timestamps
        user.derniere_modification = timezone.now()
        user.heure_derniere_modification = timezone.now()

        user.save()

        # -----------------------------
        # Create a notification for the user
        # -----------------------------
        Notification.objects.create(
            destinataire=user,
            message="Your profile has been successfully updated."
        )

        messages.success(request, "Profile updated successfully.")
        return redirect_by_privilege(user)

    # GET request → return profile page
    return render(request, "pageClient/gestionProfil.html", {"user": user})

# -----------------------------
# Change Password
# -----------------------------
@login_required(login_url="login_user")
def change_password(request):
    user = request.user

    # Internal function to redirect according to privilege
    def redirect_by_privilege(user):
        mapping = {
            'AD': 'page_admin',
            'RS': 'responsableSC',
            'CO': 'pageComptable',
            'PP': 'personnel_production',
            'SC': 'service_client',
            'CL': 'homeClient',
            'AS': 'homeSuperAdmin',
        }
        return redirect(mapping.get(user.privilege, 'homeClient'))

    if request.method == "POST":
        current_password = request.POST.get("current-password", "").strip()
        new_password = request.POST.get("new-password", "").strip()
        confirm_password = request.POST.get("confirm-password", "").strip()

        if not user.check_password(current_password):
            messages.error(request, "Current password is incorrect.")
            return redirect_by_privilege(user)

        if new_password != confirm_password:
            messages.error(request, "New password confirmation does not match.")
            return redirect_by_privilege(user)

        if len(new_password) < 6:
            messages.error(request, "New password must be at least 6 characters long.")
            return redirect_by_privilege(user)

        # Update password
        user.set_password(new_password)
        user.derniere_modification = timezone.now()
        user.heure_derniere_modification = timezone.now()
        user.save()

        # Keep the user logged in after password change
        update_session_auth_hash(request, user)

        # Notification
        Notification.objects.create(
            destinataire=user,
            message="Your password has been successfully changed."
        )

        messages.success(request, "Password updated successfully.")
        return redirect_by_privilege(user)

    # GET → render password change form
    return render(request, "pageClient/gestionProfil.html", {"user": user})



@login_required(login_url="login_user")
def delete_account(request):
    user = request.user

    # Logout first (session security)
    from django.contrib.auth import logout
    logout(request)

    # Permanently delete user
    user.delete()

    messages.success(request, "Your account has been permanently deleted.")
    return redirect("login_user")



@login_required
def supprimer_commande(request, pk):
    commande = get_object_or_404(Commande, id=pk)

    # 🔒 Interdiction de suppression si la commande est payée
    if hasattr(commande, 'paiement') and commande.paiement.statut == 'PAID':
        messages.error(
            request,
            f"Impossible de supprimer la commande CMD-{commande.id} car elle est déjà payée."
        )
        return redirect('homeClient')

    client = commande.client
    commande.delete()

    # Notification client
    Notification.objects.create(
        destinataire=client,
        message=f"Votre commande CMD-{pk} a été supprimée."
    )

    messages.success(request, "Commande supprimée avec succès.")
    return redirect('homeClient')

@login_required
def modifier_commande(request, pk):
    commande = get_object_or_404(Commande, id=pk)

    # 🔒 Prevent modification if the order is already paid
    if hasattr(commande, 'paiement') and commande.paiement.statut == 'PAID':
        messages.error(
            request,
            f"Order CMD-{commande.id} has already been paid and cannot be modified."
        )
        return redirect('homeClient')

    if request.method == "POST":
        # Update order fields from POST
        commande.date_depot = request.POST.get('date_depot')
        commande.heure_depot = request.POST.get('heure_depot')
        commande.nbre_piece = request.POST.get('nbre_piece')
        commande.services = request.POST.get('services')
        commande.montant = request.POST.get('montant')
        # Security: check required fields
        if not all([commande.date_depot, commande.heure_depot, commande.nbre_piece]):
            messages.error(request, "All required fields must be filled.")
            return redirect('modifier_commande', pk=pk)

        commande.save()

        # Notify the client
        Notification.objects.create(
            destinataire=commande.client,
            message=f"Your order CMD-{commande.id} has been updated."
        )

        messages.success(request, "Order updated successfully.")
        return redirect('homeClient')

    # Render the page (for example, if modal fails or for debugging)
    return render(request,'pageClient/modifier_commande.html',{'commande': commande})



@login_required
def supprimer_commande(request, pk):
    # Get the order
    commande = get_object_or_404(Commande, id=pk)

    # 🔒 Prevent deletion if the order is already paid
    if hasattr(commande, 'paiement') and commande.paiement.statut == 'PAID':
        messages.error(
            request,
            f"Cannot delete order CMD-{commande.id} because it has already been paid."
        )
        return redirect('homeClient')

    client = commande.client

    # Delete the order (and the associated payment will be deleted automatically due to CASCADE)
    commande.delete()

    # Notify the client
    Notification.objects.create(
        destinataire=client,
        message=f"Your order CMD-{pk} has been deleted."
    )

    messages.success(request, "Order successfully deleted.")
    return redirect('homeClient')



@login_required(login_url="login_user")
def supprimer_notification(request, pk):
    notification = get_object_or_404(Notification, id=pk)

    # Vérifie que l'utilisateur est bien le destinataire ou admin
    if request.user != notification.destinataire and request.user.privilege not in ['AD', 'AS']:
        messages.error(request, "You do not have permission to delete this notification.")
        return redirect('homeClient')  # nom de la page notifications

    notification.delete()
    messages.success(request, "Notification deleted successfully.")
    return redirect('homeClient')


