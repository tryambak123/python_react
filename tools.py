# tools.py
import json

def search_products_in_db(query: str) -> str:
    """Searches the e-commerce database for products matching the user query."""
    # Example using pseudo-ORM / raw SQL
    # results = Product.objects.filter(name__icontains=query)[:5]
    
    # Mock return data format
    found_products = [
        {"id": 101, "name": "Wireless Headphones", "price": 59.99, "stock": 14},
        {"id": 102, "name": "Bluetooth Speaker", "price": 39.99, "stock": 8}
    ]
    return json.dumps(found_products)
