import React, { useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import khaltiService from "../services/khaltiService";

interface PaymentWebViewProps {
  paymentUrl: string;
  pidx: string;
  onPaymentResult: (result: any) => void;
  onMessage: (payload: any) => void;
  onReturn?: () => void;
}

const PaymentWebView: React.FC<PaymentWebViewProps> = ({
  paymentUrl,
  pidx,
  onPaymentResult,
  onMessage,
  onReturn,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  const handleNavigationStateChange = async (navState: any) => {
    const { url } = navState;
    console.log("Navigation URL:", url);

    // Check if user has returned to return URL
    if (
      url.includes("payment/return") ||
      url.includes("example.com/payment/return")
    ) {
      setLoading(true);

      // Trigger onReturn callback
      if (onReturn) {
        onReturn();
      }

      // Verify payment status
      try {
        const result = await khaltiService.verifyPayment(pidx);

        if (result.success) {
          onPaymentResult({
            status: result.status,
            payload: {
              pidx: result.pidx,
              totalAmount: result.total_amount,
              status: result.status,
              transactionId: result.transaction_id,
              fee: result.fee,
              refunded: result.refunded,
              purchaseOrderId: result.purchase_order_id,
              purchaseOrderName: result.purchase_order_name,
            },
          });
        } else {
          onMessage({
            event: "PaymentLookUpFailure",
            message: result.error,
            needsPaymentConfirmation: true,
          });
        }
      } catch (error: any) {
        onMessage({
          event: "NetworkFailure",
          message: error.message,
          needsPaymentConfirmation: true,
        });
      }

      setLoading(false);
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView error:", nativeEvent);
    setError("Failed to load payment page");
    setLoading(false);

    onMessage({
      event: "NetworkFailure",
      message: "Failed to load payment page",
      needsPaymentConfirmation: false,
    });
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
          <ActivityIndicator size="large" color="#5C2D91" />
          <Text style={styles.loadingText}>Loading payment page...</Text>
        </View>
      )}

      <WebView
        ref={webViewRef}
        source={{ uri: paymentUrl }}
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
    color: "#5C2D91",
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

export default PaymentWebView;
