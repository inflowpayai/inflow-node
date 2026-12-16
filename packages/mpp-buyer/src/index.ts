// Public barrel for `@inflowpayai/mpp-buyer`. Anything not re-exported here is internal.

export { card, cardContextSchema, inflow, inflowContextSchema, tempo, tempoContextSchema } from './methods.client.js';

export type {
  CardBuyerParameters,
  FulfilOptions,
  InflowBuyerParameters,
  InflowChargeBuyerParameters,
  TempoBuyerParameters,
} from './types.js';

export {
  MppMalformedCredentialError,
  MppPaymentCancelledError,
  MppPaymentExpiredError,
  MppPaymentFailedError,
  MppPaymentTimeoutError,
} from './errors.js';

// Re-export payment-options types and the three auth-option shapes (referenced by `InflowBuyerParameters`)
// from core so consumers type construction and per-call `context` without a second dependency on `@inflowpayai/mpp`.
export type {
  CardPaymentOptions,
  Environment,
  InflowAnonymousClientOptions,
  InflowBearerClientOptions,
  InflowClientOptions,
  InflowPaymentOptions,
  MppCredential,
} from '@inflowpayai/mpp';

// Single import gives both the foundation client and the InFlow method: `import { Mppx, inflow } from
// '@inflowpayai/mpp-buyer'`. `Receipt` is re-exported for the manual path (`Receipt.fromResponse`).
export { Budget, Mppx, Spend } from 'mppx/client';
export { Receipt } from 'mppx';
export * as Discovery from 'mppx/discovery';
