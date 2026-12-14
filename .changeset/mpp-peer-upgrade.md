---
'@inflowpayai/mpp': minor
'@inflowpayai/mpp-buyer': minor
'@inflowpayai/mpp-seller': minor
---

Require `mppx ^0.22.14`. The updated Buyer rejects challenges that explicitly request the default `Authorization` header
while allowing valid offers in the same response.
