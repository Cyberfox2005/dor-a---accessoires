# DORÉA — Full-Stack Architecture Blueprint

Clean folder layout separating the Laravel REST API (`dorea-backend`) and React storefront/admin (`dorea-frontend`).

```text
dorea-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── Storefront/
│   │   │   │   │   ├── CategoryController.php
│   │   │   │   │   ├── ProductController.php
│   │   │   │   │   ├── ShippingRateController.php
│   │   │   │   │   └── OrderController.php
│   │   │   │   └── Admin/
│   │   │   │       ├── AuthController.php
│   │   │   │       ├── DashboardController.php
│   │   │   │       ├── ProductManagementController.php
│   │   │   │       ├── OrderManagementController.php
│   │   │   │       └── ShippingRateManagementController.php
│   │   ├── Requests/
│   │   │   ├── StoreOrderRequest.php
│   │   │   ├── StoreProductRequest.php
│   │   │   ├── UpdateProductRequest.php
│   │   │   └── UpdateShippingRateRequest.php
│   │   └── Resources/
│   │       ├── CategoryResource.php
│   │       ├── ProductResource.php
│   │       ├── OrderResource.php
│   │       └── ShippingRateResource.php
│   └── Models/
│       ├── User.php
│       ├── Category.php
│       ├── Product.php
│       ├── ProductImage.php
│       ├── ShippingRate.php
│       ├── Order.php
│       └── OrderItem.php
├── database/
│   ├── migrations/
│   │   ├── 2026_01_01_000001_create_users_table.php
│   │   ├── 2026_01_01_000002_create_categories_table.php
│   │   ├── 2026_01_01_000003_create_products_table.php
│   │   ├── 2026_01_01_000004_create_product_images_table.php
│   │   ├── 2026_01_01_000005_create_shipping_rates_table.php
│   │   ├── 2026_01_01_000006_create_orders_table.php
│   │   └── 2026_01_01_000007_create_order_items_table.php
│   └── seeders/
│       ├── AdminSeeder.php
│       ├── CategorySeeder.php
│       └── ShippingRateSeeder.php
├── routes/
│   └── api.php
└── storage/app/public/products/   # Exposed via `php artisan storage:link`

dorea-frontend/
├── src/
│   ├── api/            # Axios / fetch client separating public & Bearer admin calls
│   ├── context/        # CartContext (localStorage) + I18nContext (FR/AR/EN RTL) + ThemeContext
│   ├── components/     # Header, Hero, ProductCard, CartDrawer, Footer, StatusBadge
│   ├── pages/          # HomePage, CatalogPage, ProductDetailPage, CheckoutPage, AdminPage
│   └── main.tsx
└── index.html
```

## Setup Commands (Laravel + MySQL)
```bash
composer install
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
```
