// services/esewaService.ts
import CryptoJS from "crypto-js";
import { ESEWA_CONFIG } from "../constants/esewaConfig";

interface PaymentData {
  amount: number;
  tax_amount?: number;
  product_service_charge?: number;
  product_delivery_charge?: number;
  transaction_uuid: string;
  product_name: string;
}

interface PaymentFormData {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
}

interface StatusResponse {
  product_code: string;
  transaction_uuid: string;
  total_amount: number;
  status:
    | "COMPLETE"
    | "PENDING"
    | "FULL_REFUND"
    | "PARTIAL_REFUND"
    | "AMBIGUOUS"
    | "NOT_FOUND"
    | "CANCELED";
  ref_id: string | null;
}

class EsewaService {
  private generateSignature(message: string): string {
    const hash = CryptoJS.HmacSHA256(message, ESEWA_CONFIG.secretKey);
    return CryptoJS.enc.Base64.stringify(hash);
  }

  private calculateTotalAmount(
    amount: number,
    tax_amount: number = 0,
    product_service_charge: number = 0,
    product_delivery_charge: number = 0
  ): number {
    return (
      amount + tax_amount + product_service_charge + product_delivery_charge
    );
  }

  generatePaymentFormData(paymentData: PaymentData): PaymentFormData {
    const {
      amount,
      tax_amount = 0,
      product_service_charge = 0,
      product_delivery_charge = 0,
      transaction_uuid,
    } = paymentData;

    const total_amount = this.calculateTotalAmount(
      amount,
      tax_amount,
      product_service_charge,
      product_delivery_charge
    );

    // Create signature string: total_amount,transaction_uuid,product_code
    const signatureString = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${ESEWA_CONFIG.productCode}`;
    console.log("Signature String:", signatureString);

    const signature = this.generateSignature(signatureString);
    console.log("Generated Signature:", signature);

    return {
      amount: amount.toString(),
      tax_amount: tax_amount.toString(),
      total_amount: total_amount.toString(),
      transaction_uuid,
      product_code: ESEWA_CONFIG.productCode,
      product_service_charge: product_service_charge.toString(),
      product_delivery_charge: product_delivery_charge.toString(),
      success_url: ESEWA_CONFIG.successUrl,
      failure_url: ESEWA_CONFIG.failureUrl,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature,
    };
  }

  getPaymentUrl(): string {
    return ESEWA_CONFIG.environment === "TEST"
      ? ESEWA_CONFIG.testUrl
      : ESEWA_CONFIG.prodUrl;
  }

  async checkPaymentStatus(
    transaction_uuid: string,
    total_amount: number
  ): Promise<StatusResponse> {
    const baseUrl =
      ESEWA_CONFIG.environment === "TEST"
        ? ESEWA_CONFIG.testStatusUrl
        : ESEWA_CONFIG.prodStatusUrl;

    const url = `${baseUrl}?product_code=${ESEWA_CONFIG.productCode}&total_amount=${total_amount}&transaction_uuid=${transaction_uuid}`;

    console.log("Status check URL:", url);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Status response:", data);

      return data;
    } catch (error: any) {
      console.error("Status check error:", error);
      throw new Error(`Failed to check payment status: ${error.message}`);
    }
  }

  verifyResponseSignature(responseData: any): boolean {
    const {
      transaction_code,
      status,
      total_amount,
      transaction_uuid,
      product_code,
      signed_field_names,
      signature: receivedSignature,
    } = responseData;

    // Create signature string from signed_field_names
    const signatureString = `transaction_code=${transaction_code},status=${status},total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code},signed_field_names=${signed_field_names}`;

    const calculatedSignature = this.generateSignature(signatureString);

    console.log("Received signature:", receivedSignature);
    console.log("Calculated signature:", calculatedSignature);

    return calculatedSignature === receivedSignature;
  }

  decodeBase64Response(encodedResponse: string): any {
    try {
      const decodedString = atob(encodedResponse);
      return JSON.parse(decodedString);
    } catch (error) {
      console.error("Failed to decode response:", error);
      throw new Error("Invalid response format");
    }
  }
}

export default new EsewaService();
