from django.shortcuts import redirect, render
from django.contrib import messages

# Create your views here.

def index(request):
    # Si l'utilisateur est connecté
    if request.user.is_authenticated:
        privilege = getattr(request.user, 'privilege', None)

        # Message de confirmation (facultatif)
        messages.success(request, "Session retrieved")

        if privilege == "CL":
            return redirect('homeClient')
        elif privilege == "RS":
            return redirect('responsableSC')
        elif privilege == "CO":
            return redirect('pageComptable')
        elif privilege == "AD":
            return redirect('page_admin')

    # Aucun message pour les visiteurs
    return render(request, 'pageVisiteur/index.html')
