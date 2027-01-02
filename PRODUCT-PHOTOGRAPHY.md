# Optional product photography

Disabled by default. The existing browser-rendered mockup remains available without a photography provider. No image service or subscription is included.

After approval, the operator can set all three runtime variables in the server secret manager. Do not commit credentials.

- PRODUCT_PHOTO_URL is the complete HTTPS generation endpoint. Plain HTTP is accepted only on 127.0.0.1 for local testing.
- PRODUCT_PHOTO_MODEL selects a compatible image model.
- PRODUCT_PHOTO_KEY is the server-side bearer token.

The endpoint must accept a JSON POST with model, prompt and n=1. It must return a single base64 PNG, WebP or JPEG in data[0].b64_json. URL-only responses and redirects are rejected. The provider must support the requested product-only use case and enforce its content safeguards.

When configured, signed-in editors can open Photos, animation & section order on supported cinematic designs and choose Generate product photo. Only their typed product description and a fixed photography instruction go to the provider. The browser receives a resized WebP for the existing editable photo slot. The previous photo remains on failure. This feature does not replace a template’s 3D mesh or alter publishing permissions.

Limits are three requests per signed-in user per hour and ten per minute per server process. These are traffic controls, not billing caps. Configure provider-side spending limits separately before activation. Remove the variables and restart the app to disable.

Run node scripts/check-product-photo.cjs to test the adapter with an isolated loopback fixture. This does not verify image quality or a live provider.
