---
'@inflowpayai/mpp-seller': patch
---

Use the connected Stripe profile's livemode in charge challenges so buyers can detect a test or live mode mismatch
before requesting a token. When the profile omits livemode, preserve the route's setting.
