import { API_CONFIG, KHALTI_CONFIG } from "../constants/config";

interface PaymentData {
  amount: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  purchase_order_id: string;
  purchase_order_name: string;
}

interface PaymentInitResponse {
  success: boolean;
  pidx?: string;
  payment_url?: string;
  error?: string;
}

interface PaymentVerifyResponse {
  success: boolean;
  status?: string;
  transaction_id?: string;
  pidx?: string;
  total_amount?: number;
  fee?: number;
  refunded?: boolean;
  purchase_order_id?: string;
  purchase_order_name?: string;
  error?: string;
}

class KhaltiService {
  private config: any = null;
  private pidx: string | null = null;

  async initializePayment(
    paymentData: PaymentData
  ): Promise<PaymentInitResponse> {
    console.log("Initializing payment with data:", paymentData);

    try {
      const requestBody = {
        return_url: KHALTI_CONFIG.returnUrl,
        website_url: "https://example.com/",
        amount: paymentData.amount * 100, // Convert to paisa
        purchase_order_id: paymentData.purchase_order_id,
        purchase_order_name: paymentData.purchase_order_name,
        customer_info: {
          name: paymentData.customer_name || "Test Customer",
          email: paymentData.customer_email || "test@khalti.com",
          phone: paymentData.customer_phone || "9800000001",
        },
      };

      console.log("Request body:", JSON.stringify(requestBody, null, 2));
      console.log("Using public key:", KHALTI_CONFIG.publicKey);
      console.log(
        "API URL:",
        `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.initPayment}`
      );

      const response = await fetch(
        `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.initPayment}`,
        {
          method: "POST",
          headers: {
            Authorization: `Key ${KHALTI_CONFIG.publicKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      const responseText = await response.text();
      console.log("Response status:", response.status);
      console.log("Response text:", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse response:", parseError);
        throw new Error("Invalid response from payment gateway");
      }

      if (response.ok && data.pidx) {
        this.pidx = data.pidx;
        this.config = {
          publicKey: KHALTI_CONFIG.publicKey,
          pidx: data.pidx,
          environment: KHALTI_CONFIG.environment,
          returnUrl: KHALTI_CONFIG.returnUrl,
        };

        console.log("Payment initialized successfully:", data);
        return {
          success: true,
          pidx: data.pidx,
          payment_url: data.payment_url,
        };
      } else {
        console.error("Payment initialization failed:", data);
        throw new Error(
          data.detail || data.message || "Payment initialization failed"
        );
      }
    } catch (error: any) {
      console.error("Payment initialization error:", error);
      return {
        success: false,
        error: error.message || "Network error occurred",
      };
    }
  }

  async verifyPayment(pidx: string): Promise<PaymentVerifyResponse> {
    console.log("Verifying payment for pidx:", pidx);

    try {
      const response = await fetch(
        `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.lookup}`,
        {
          method: "POST",
          headers: {
            Authorization: `Key ${KHALTI_CONFIG.publicKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ pidx }),
        }
      );

      const responseText = await response.text();
      console.log("Verification response status:", response.status);
      console.log("Verification response text:", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse verification response:", parseError);
        throw new Error("Invalid response from verification API");
      }

      if (response.ok) {
        console.log("Payment verification successful:", data);
        return {
          success: true,
          status: data.status,
          transaction_id: data.transaction_id,
          pidx: data.pidx,
          total_amount: data.total_amount,
          fee: data.fee,
          refunded: data.refunded,
          purchase_order_id: data.purchase_order_id,
          purchase_order_name: data.purchase_order_name,
        };
      } else {
        console.error("Payment verification failed:", data);
        throw new Error(
          data.detail || data.message || "Payment verification failed"
        );
      }
    } catch (error: any) {
      console.error("Payment verification error:", error);
      return {
        success: false,
        error: error.message || "Verification failed",
      };
    }
  }

  getPaymentUrl(pidx: string): string {
    const baseUrl =
      KHALTI_CONFIG.environment === "TEST"
        ? "https://test-pay.khalti.com"
        : "https://pay.khalti.com";

    const url = `${baseUrl}/?pidx=${pidx}`;
    console.log("Generated payment URL:", url);
    return url;
  }
}

export default new KhaltiService();
