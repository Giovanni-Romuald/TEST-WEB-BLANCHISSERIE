import csv
from django.http import HttpResponse, HttpResponseForbidden, JsonResponse
from django.shortcuts import get_object_or_404, render,redirect
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST

from bd.models import Commande, Notification, Paiement
from django.utils.timezone import now
from datetime import timedelta
from django.conf import settings
from django.contrib import messages

# Create your views here.
from django.db.models import Sum, Avg, Count, F
from django.utils.dateparse import parse_date



@login_required(login_url="login_user")
def page_comptable(request):
    user = request.user

    if user.privilege != "CO":
        return HttpResponseForbidden(render(request, "403.html"))

    # Rendu initial sans filtre AJAX
    today = now().date()
    start_date = today.replace(day=1)
    end_date = today

    recent_payments = Paiement.objects.select_related('client') \
        .order_by('-date_paiement')[:10]

    all_payments = Paiement.objects.all()

    total_revenue = all_payments.filter(statut='PAID').aggregate(total=Sum('montant'))['total'] or 0
    pending_payments = all_payments.filter(statut='PENDING').count()
    validated_payments = all_payments.filter(statut='PAID').count()
    rejected_payments = all_payments.filter(statut='FAILED').count()

    monthly_orders_qs = Commande.objects.all()
    monthly_revenue = monthly_orders_qs.aggregate(total=Sum('montant'))['total'] or 0
    monthly_orders = monthly_orders_qs.count()
    average_order_value = monthly_orders_qs.aggregate(avg=Avg('montant'))['avg'] or 0
    total_paid = all_payments.count()
    payment_success_rate = (validated_payments / total_paid * 100) if total_paid else 0

    all_commandes = Commande.objects.all()
    active_orders = all_commandes.filter(statut__in=['RECU', 'EN_COURS']).count()
    pending_orders = all_commandes.filter(statut='RECU').count()

    last_week = today - timedelta(days=7)
    active_last_week = all_commandes.filter(statut__in=['RECU', 'EN_COURS'], date_commande__gte=last_week).count()
    trend_active = active_orders - active_last_week

    pending_last_week = all_commandes.filter(statut='RECU', date_commande__gte=last_week).count()
    trend_pending = pending_orders - pending_last_week

    recent_commandes = all_commandes.select_related('client', 'succursale') \
                        .order_by('-date_commande')[:10]

    notifications = user.notifications.all().order_by('-date_creation')

    context = {
        "recent_payments": recent_payments,
        "commandes": recent_commandes,
        "active_orders": active_orders,
        "pending_orders": pending_orders,
        "trend_active": trend_active,
        "trend_pending": trend_pending,
        "notifications": notifications,
        "payments": all_payments,
        "total_revenue": total_revenue,
        "pending_payments": pending_payments,
        "validated_payments": validated_payments,
        "rejected_payments": rejected_payments,
        "monthly_revenue": monthly_revenue,
        "monthly_orders": monthly_orders,
        "average_order_value": average_order_value,
        "payment_success_rate": payment_success_rate,
        "period": "month",
        "start_date": start_date,
        "end_date": end_date,
    }

    return render(request, 'pageComptable/comptable.html', context)


def ajax_comptable_data(request):
    user = request.user
    if user.privilege != "CO":
        return JsonResponse({"error": "Forbidden"}, status=403)

    period = request.GET.get('period', 'month')
    today = now().date()

    start_date = today
    end_date = today

    # Gestion des périodes
    if period == 'today':
        start_date = end_date = today
    elif period == 'week':
        start_date = today - timedelta(days=today.weekday())
        end_date = today
    elif period == 'month':
        start_date = today.replace(day=1)
        end_date = today
    elif period == 'quarter':
        month = ((today.month - 1) // 3) * 3 + 1
        start_date = today.replace(month=month, day=1)
        end_date = today
    elif period == 'year':
        start_date = today.replace(month=1, day=1)
        end_date = today
    elif period == 'custom':
        from_date = request.GET.get('from')
        to_date = request.GET.get('to')
        start_date = parse_date(from_date) if from_date else today
        end_date = parse_date(to_date) if to_date else today

    # Paiements filtrés
    paiements_qs = Paiement.objects.filter(
        date_paiement__date__gte=start_date,
        date_paiement__date__lte=end_date
    ).select_related('client', 'commande')

    paiements = [
        {
            "id": p.id,
            "commande_id": p.commande.id,
            "client": p.client.username,
            "montant": float(p.montant),
            "statut": p.statut,
            "date_paiement": p.date_paiement.strftime("%d/%m/%Y %H:%M")
        } for p in paiements_qs
    ]

    total_revenue = paiements_qs.filter(statut='PAID').aggregate(total=Sum('montant'))['total'] or 0
    pending_payments = paiements_qs.filter(statut='PENDING').count()
    validated_payments = paiements_qs.filter(statut='PAID').count()
    rejected_payments = paiements_qs.filter(statut='FAILED').count()

    return JsonResponse({
        "paiements": paiements,
        "stats": {
            "total_revenue": float(total_revenue),
            "pending_payments": pending_payments,
            "validated_payments": validated_payments,
            "rejected_payments": rejected_payments,
        }
    })

# -----------------------------
# Export CSV pour le comptable
# -----------------------------
@login_required(login_url="login_user")
def export_comptable_csv(request):
    user = request.user
    if user.privilege != "CO":
        return HttpResponseForbidden("Forbidden")

    period = request.GET.get('period', 'month')
    today = now().date()

    # même logique de période que ci-dessus
    if period == 'today':
        start_date = today
    elif period == 'week':
        start_date = today - timedelta(days=today.weekday())
    elif period == 'month':
        start_date = today.replace(day=1)
    elif period == 'quarter':
        month = ((today.month - 1) // 3) * 3 + 1
        start_date = today.replace(month=month, day=1)
    elif period == 'year':
        start_date = today.replace(month=1, day=1)
    elif period == 'custom':
        start_date = request.GET.get('from', today)
        end_date = request.GET.get('to', today)
    else:
        start_date = today.replace(day=1)

    end_date = today if period != 'custom' else request.GET.get('to', today)

    paiements = Paiement.objects.filter(date_paiement__date__gte=start_date, date_paiement__date__lte=end_date)

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename="comptable_report_{period}.csv"'

    import csv
    writer = csv.writer(response)
    writer.writerow(['Payment ID', 'Order', 'Client', 'Amount (€)', 'Status', 'Date'])

    for p in paiements:
        writer.writerow([
            p.id,
            f"CMD-{p.commande.id}",
            p.client.username,
            f"{p.montant:.2f}",
            p.statut,
            p.date_paiement.strftime("%d/%m/%Y %H:%M")
        ])

    return response

@login_required(login_url="login_user")
@require_POST
def validate_payment(request, payment_id):
    """
    Valide un paiement en attente et notifie le client.
    """
    payment = get_object_or_404(Paiement, id=payment_id)

    if payment.statut != 'PENDING':
        messages.error(request, "Only pending payments can be validated.")
        return redirect('pageComptable')

    payment.statut = 'PAID'
    payment.save()

    # Crée une notification pour le client
    Notification.objects.create(
        destinataire=payment.client,
        message=f"Your payment #{payment.id} for order #{payment.commande.id} has been validated."
    )

    messages.success(request, f"Payment #{payment.id} validated successfully.")
    return redirect('pageComptable')


@login_required(login_url="login_user")
@require_POST
def reject_payment(request, payment_id):
    """
    Rejette un paiement en attente et notifie le client.
    """
    payment = get_object_or_404(Paiement, id=payment_id)

    if payment.statut != 'PENDING':
        messages.error(request, "Only pending payments can be rejected.")
        return redirect('pageComptable')

    payment.statut = 'FAILED'
    payment.save()

    # Crée une notification pour le client
    Notification.objects.create(
        destinataire=payment.client,
        message=f"Your payment #{payment.id} for order #{payment.commande.id} has been rejected."
    )

    messages.success(request, f"Payment #{payment.id} rejected.")
    return redirect('pageComptable')




@login_required(login_url="login_user")
def export_payments_csv_c(request):
    # Récupérer les paiements (tu peux filtrer par user si besoin)
    payments = Paiement.objects.all().select_related('commande', 'client').order_by('-date_paiement')

    # Création du fichier CSV
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="payments.csv"'

    writer = csv.writer(response)
    writer.writerow(['Payment ID', 'Order ID', 'Client', 'Amount (€)', 'Date', 'Status'])

    for p in payments:
        writer.writerow([
            f"#{p.id}",
            f"#{p.commande.id}",
            p.client.username if p.client else "N/A",
            f"{p.montant:.2f}",
            p.date_paiement.strftime("%d/%m/%Y %H:%M"),
            p.statut
        ])

    return response


