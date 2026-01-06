from django.http import HttpResponseForbidden, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render

from bd.models import Commande, Notification,Succursale
from django.contrib import messages
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required




# Create your views here.
@login_required(login_url="login_user")
def page_responsable_surcussale(request):
    user = request.user

    # Security gate
    if user.privilege != "RS":
        return HttpResponseForbidden(render(request, "403.html"))

    # Succursale gérée par ce responsable
    succursale = Succursale.objects.filter(manager=user).first()

    if succursale:
        commandes = Commande.objects.filter(succursale=succursale).order_by('-date_commande')

        commandes_received = commandes.filter(statut='RECU').count()
        commandes_in_progress = commandes.filter(statut='EN_COURS').count()
        commandes_completed = commandes.filter(statut='TERMINE').count()
        commandes_delivered = commandes.filter(statut='LIVRE').count()
    else:
        commandes = Commande.objects.none()
        commandes_received = 0
        commandes_in_progress = 0
        commandes_completed = 0
        commandes_delivered = 0

    context = {
        'succursale': succursale,
        'commandes': commandes,
        'commandes_received': commandes_received,
        'commandes_in_progress': commandes_in_progress,
        'commandes_completed': commandes_completed,
        'commandes_delivered': commandes_delivered,
    }

    return render(request, 'pageResponsableSC/responsable_surcussale.html', context)



@login_required(login_url="login_user")
def update_order_status(request, order_id):
    """
    Updates an order status via POST form.
    Enforces strict order progression:
    ATTENTE_RECEPTION -> RECU -> EN_COURS -> TERMINE -> LIVRE
    Sends a notification to the client for each status change.
    """
    if request.method != "POST":
        messages.error(request, "Unauthorized request method.")
        return redirect('responsableSC')

    # Récupération de la commande
    cmd = get_object_or_404(Commande, id=order_id)
    new_status = request.POST.get("new_status")

    # Définir l'ordre strict des statuts
    STATUTS = ['ATTENTE_RECEPTION', 'RECU', 'EN_COURS', 'TERMINE', 'LIVRE']

    # Si le paiement vient juste d'être validé, mettre à jour automatiquement
    if cmd.paiement.statut == 'PAID' and cmd.statut == 'RECU' and new_status == 'ATTENTE_RECEPTION':
        cmd.statut = 'ATTENTE_RECEPTION'
        cmd.save()
        Notification.objects.create(
            destinataire=cmd.client,
            message=f"Your order #{cmd.id} status has been updated to 'Waiting for reception'."
        )
        messages.success(request, f"Order #{cmd.id} is now waiting for reception.")
        return redirect('responsableSC')

    # Validation du nouveau statut
    if not new_status or new_status not in STATUTS:
        messages.error(request, "Invalid status.")
        return redirect('responsableSC')

    current_index = STATUTS.index(cmd.statut)
    new_index = STATUTS.index(new_status)

    # Vérifie qu'on ne saute pas de statut
    if new_index != current_index + 1:
        messages.error(request, "You cannot skip order statuses.")
        return redirect('responsableSC')

    # Mise à jour du statut
    cmd.statut = new_status
    cmd.save()

    # Notification pour le client
    if cmd.client:
        notif_message = f"Your order #{cmd.id} status has been updated to '{cmd.get_statut_display()}'."
        Notification.objects.create(destinataire=cmd.client, message=notif_message)

    messages.success(
        request,
        f"Order #{cmd.id} has been successfully updated to {cmd.get_statut_display()}."
    )
    return redirect('responsableSC')


@login_required
def cancel_order(request, order_id):
    """
    Cancels an order via POST form if it has not yet been delivered.
    Creates a notification for the client.
    """
    if request.method == "POST":
        cmd = get_object_or_404(Commande, id=order_id)

        if cmd.statut == 'LIVRE':
            messages.error(request, "You cannot cancel an order that has already been delivered.")
            return redirect('responsableSC')

        cmd.statut = 'ANNULE'  # Ensure 'ANNULE' exists in STATUT_CHOICES
        cmd.save()

        # Notify the client
        if cmd.client:
            notif_message = f"Your order #{cmd.id} has been cancelled."
            Notification.objects.create(destinataire=cmd.client, message=notif_message)

        messages.success(request, f"Order #{cmd.id} has been successfully cancelled.")
        return redirect('responsableSC')

    messages.error(request, "Unauthorized request method.")
    return redirect('responsableSC')
