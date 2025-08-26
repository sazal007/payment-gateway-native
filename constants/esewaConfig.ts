// constants/esewaConfig.ts
export const ESEWA_CONFIG = {
  // Test credentials
  productCode: "EPAYTEST",
  secretKey: "8gBm/:&EnhH.1/q", // Test secret key
  environment: "TEST" as const, // 'PROD' for production

  // URLs
  testUrl: "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  prodUrl: "https://epay.esewa.com.np/api/epay/main/v2/form",
  testStatusUrl: "https://rc.esewa.com.np/api/epay/transaction/status/",
  prodStatusUrl: "https://epay.esewa.com.np/api/epay/transaction/status/",

  // Return URLs - replace with your actual URLs
  successUrl: "https://yourapp.com/payment/success",
  failureUrl: "https://yourapp.com/payment/failure",
};

export const TEST_CREDENTIALS = {
  esewaId: "9806800001", // 9806800001/2/3/4/5
  password: "Nepal@123",
  mpin: "1122",
  token: "123456",
};
