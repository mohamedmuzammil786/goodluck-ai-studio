# GOODLUCK SHOEMART Security Specification

## 1. Data Invariants
- Only verified administrator accounts (`mohamedmuzammil20804@gmail.com` with `email_verified == true` or an explicitly provisioned `/admins/{uid}` record) may create, update, or delete `/products/{productId}`.
- Storefront customers may read `/products` without signing in, but cannot mutate catalog pricing, stock, or metadata.
- `/orders/{orderId}` contains PII (`address`, `phone`, `email`) and is strictly isolated: only the verified `customerUid` owner or an administrator may `get` or `list` an order.
- New `/orders/{orderId}` creations must be verified (`email_verified == true`), bind `customerUid == request.auth.uid`, enforce `stageIndex == 0` (for non-admins), and bind `createdAt == request.time` and `updatedAt == request.time`.
- Order updates are restricted exclusively to admins and only allow modifying `stageIndex`, `estimatedDelivery`, and `updatedAt`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated product creation (`request.auth == null`) -> `PERMISSION_DENIED`.
2. Non-admin verified user updating product price -> `PERMISSION_DENIED`.
3. Spoofed admin email with `email_verified == false` -> `PERMISSION_DENIED`.
4. Shadow field injection (`isAdmin: true`, `ghostField: 1`) on `/products` or `/orders` -> `PERMISSION_DENIED`.
5. Oversized document ID (`> 128` chars or invalid characters) -> `PERMISSION_DENIED`.
6. Self-escalation: user attempting to write `/admins/{request.auth.uid}` -> `PERMISSION_DENIED`.
7. Non-admin reading another customer's `/orders/{orderId}` PII -> `PERMISSION_DENIED`.
8. Non-admin running unrestricted `list` query across `/orders` -> `PERMISSION_DENIED`.
9. Order creation bypassing initial `stageIndex == 0` (e.g. `stageIndex: 3`) by a non-admin -> `PERMISSION_DENIED`.
10. Client-spoofed `createdAt` / `updatedAt` timestamps not matching `request.time` -> `PERMISSION_DENIED`.
11. Invalid category or paymentMethod (`paymentMethod: "card"`) -> `PERMISSION_DENIED`.
12. Product update attempting to overwrite immutable `createdAt` or `id` -> `PERMISSION_DENIED`.
