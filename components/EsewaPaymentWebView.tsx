// components/EsewaPaymentWebView.tsx
import React, { useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import esewaService from "../services/esewaService";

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

interface EsewaPaymentWebViewProps {
  formData: PaymentFormData;
  onPaymentResult: (result: any) => void;
  onPaymentError: (error: string) => void;
}

const EsewaPaymentWebView: React.FC<EsewaPaymentWebViewProps> = ({
  formData,
  onPaymentResult,
  onPaymentError,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  // Generate HTML form for eSewa payment
  const generatePaymentHTML = (): string => {
    const paymentUrl = esewaService.getPaymentUrl();

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>eSewa Payment</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
          }
          .container {
            max-width: 400px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
          }
          .logo {
            color: #60bb46;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .amount {
            font-size: 18px;
            margin: 10px 0;
          }
          .submit-btn {
            background-color: #60bb46;
            color: white;
            padding: 12px 30px;
            border: none;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            width: 100%;
            margin-top: 20px;
          }
          .submit-btn:hover {
            background-color: #50a036;
          }
          .loading {
            text-align: center;
            padding: 20px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">eSewa</div>
            <div class="amount">Amount: NPR ${formData.total_amount}</div>
            <div>Transaction: ${formData.transaction_uuid}</div>
          </div>
          
          <form id="esewaForm" action="${paymentUrl}" method="POST">
            <input type="hidden" name="amount" value="${formData.amount}">
            <input type="hidden" name="tax_amount" value="${formData.tax_amount}">
            <input type="hidden" name="total_amount" value="${formData.total_amount}">
            <input type="hidden" name="transaction_uuid" value="${formData.transaction_uuid}">
            <input type="hidden" name="product_code" value="${formData.product_code}">
            <input type="hidden" name="product_service_charge" value="${formData.product_service_charge}">
            <input type="hidden" name="product_delivery_charge" value="${formData.product_delivery_charge}">
            <input type="hidden" name="success_url" value="${formData.success_url}">
            <input type="hidden" name="failure_url" value="${formData.failure_url}">
            <input type="hidden" name="signed_field_names" value="${formData.signed_field_names}">
            <input type="hidden" name="signature" value="${formData.signature}">
            
            <button type="submit" class="submit-btn">Pay with eSewa</button>
          </form>
          
          <div class="loading" id="loading" style="display: none;">
            <p>Redirecting to eSewa...</p>
          </div>
        </div>

        <script>
          document.getElementById('esewaForm').addEventListener('submit', function() {
            document.getElementById('loading').style.display = 'block';
          });
        </script>
      </body>
      </html>
    `;
  };

  const handleNavigationStateChange = async (navState: any) => {
    const { url } = navState;
    console.log("Navigation URL:", url);

    // Check for success URL
    if (
      url.includes("payment/success") ||
      url.includes("yourapp.com/payment/success")
    ) {
      console.log("Payment Success URL detected");

      // Extract parameters from URL if available
      try {
        const urlObj = new URL(url);
        const encodedData = urlObj.searchParams.get("data");

        if (encodedData) {
          const decodedData = esewaService.decodeBase64Response(encodedData);
          console.log("Decoded response:", decodedData);

          // Verify signature
          const isValid = esewaService.verifyResponseSignature(decodedData);

          if (isValid) {
            // Check payment status via API
            const statusResult = await esewaService.checkPaymentStatus(
              formData.transaction_uuid,
              parseFloat(formData.total_amount)
            );

            onPaymentResult({
              status: statusResult.status,
              transaction_uuid: formData.transaction_uuid,
              total_amount: formData.total_amount,
              ref_id: statusResult.ref_id,
              response: decodedData,
              verified: true,
            });
          } else {
            onPaymentError("Payment verification failed - invalid signature");
          }
        } else {
          // Fallback - check status directly
          const statusResult = await esewaService.checkPaymentStatus(
            formData.transaction_uuid,
            parseFloat(formData.total_amount)
          );

          onPaymentResult({
            status: statusResult.status,
            transaction_uuid: formData.transaction_uuid,
            total_amount: formData.total_amount,
            ref_id: statusResult.ref_id,
            verified: false,
          });
        }
      } catch (error: any) {
        console.error("Error processing success:", error);
        onPaymentError(`Payment processing failed: ${error.message}`);
      }
    }

    // Check for failure URL
    else if (
      url.includes("payment/failure") ||
      url.includes("yourapp.com/payment/failure")
    ) {
      console.log("Payment Failure URL detected");
      onPaymentError("Payment was cancelled or failed");
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView error:", nativeEvent);
    setError("Failed to load payment page");
    setLoading(false);
    onPaymentError("Failed to load payment page");
  };

  const handleLoad = () => {
    setLoading(false);
    setError(null);
  };

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#60bb46" />
          <Text style={styles.loadingText}>Loading eSewa payment...</Text>
        </View>
      )}

      <WebView
        ref={webViewRef}
        source={{ html: generatePaymentHTML() }}
        style={styles.webview}
        onNavigationStateChange={handleNavigationStateChange}
        onError={handleError}
        onLoad={handleLoad}
        startInLoadingState={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        cacheEnabled={false}
        incognito={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    zIndex: 1,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#60bb46",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
  },
});

export default EsewaPaymentWebView;
