from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import render
from .models import Product

PRODUCT_FIELDS = ['id', 'name', 'category', 'price', 'stock', 'description']


def dashboard(request):
    return render(request, 'Index.html')


def product_list(request):
    query = request.GET.get('q', '').strip()
    products = Product.objects.all()

    if query:
        products = products.filter(
            Q(name__icontains=query) | Q(category__icontains=query)
        )

    products = products.order_by('name')
    items = [
        {field: getattr(product, field) for field in PRODUCT_FIELDS}
        for product in products
    ]

    filtered_count = products.count()
    stats = {
        'total_products': Product.objects.count(),
        'filtered_products': filtered_count,
        'low_stock': products.filter(stock__lte=10).count(),
        'categories': products.values_list('category', flat=True).distinct().count(),
        'best_seller': products.order_by('-stock').first().name if filtered_count else None,
    }

    return JsonResponse({'products': items, 'stats': stats})
