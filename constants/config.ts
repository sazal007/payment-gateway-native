export const KHALTI_CONFIG = {
  publicKey: "206457880ca54dfdb58f557929c80ccf", //test_public_key_dc74e0fd57cb46cd93832aee0a507256
  environment: "TEST" as const, // 'PROD' for production
  returnUrl: "https://example.com/payment/return",
};

export const API_CONFIG = {
  baseUrl: "https://a.khalti.com/api/v2",
  endpoints: {
    initPayment: "/epayment/initiate/",
    lookup: "/epayment/lookup/",
  },
};

// Test Credentials for sandbox
export const TEST_CREDENTIALS = {
  khaltiIds: [
    "9800000000",
    "9800000001",
    "9800000002",
    "9800000003",
    "9800000004",
    "9800000005",
  ],
  mpin: "1111",
  otp: "987654",
};
