import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import PaymentWebView from "../components/PaymentWebView";
import khaltiService from "../services/khaltiService";

export default function PaymentScreen() {
  const { paymentData } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [pidx, setPidx] = useState<string | null>(null);

  const parsedPaymentData = paymentData
    ? JSON.parse(paymentData as string)
    : null;

  useEffect(() => {
    console.log("Payment screen mounted with data:", parsedPaymentData);
    if (parsedPaymentData) {
      initializePayment();
    } else {
      setError("No payment data provided");
      setLoading(false);
    }
  }, []);

  const initializePayment = async () => {
    console.log("Starting payment initialization...");
    setLoading(true);
    setError(null);

    try {
      const result = await khaltiService.initializePayment(parsedPaymentData);
      console.log("Payment initialization result:", result);

      if (result.success && result.pidx) {
        setPidx(result.pidx);
        const finalPaymentUrl =
          result.payment_url || khaltiService.getPaymentUrl(result.pidx);
        console.log("Setting payment URL:", finalPaymentUrl);
        setPaymentUrl(finalPaymentUrl);
      } else {
        console.error("Payment initialization failed:", result.error);
        setError(result.error || "Failed to initialize payment");
      }
    } catch (error: any) {
      console.error("Payment initialization exception:", error);
      setError("Failed to initialize payment: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentResult = (paymentResult: any) => {
    console.log("Payment Result received:", paymentResult);
    router.push({
      pathname: "/result",
      params: {
        paymentResult: JSON.stringify(paymentResult),
        paymentData: JSON.stringify(parsedPaymentData),
      },
    });
  };

  const handleMessage = (payload: any) => {
    console.log("Payment Message received:", payload);

    switch (payload.event) {
      case "NetworkFailure":
        Alert.alert(
          "Network Error",
          payload.message || "Network connection failed"
        );
        break;
      case "PaymentLookUpFailure":
        Alert.alert(
          "Payment Verification Failed",
          payload.message || "Could not verify payment"
        );
        break;
      case "ReturnUrlLoadFailure":
        Alert.alert(
          "Return URL Error",
          payload.message || "Failed to load return page"
        );
        break;
      default:
        console.log("Unhandled message event:", payload.event, payload.message);
    }

    if (payload.needsPaymentConfirmation && pidx) {
      console.log("Payment confirmation needed for pidx:", pidx);
      // You can trigger manual verification here if needed
    }
  };

  const handleReturn = () => {
    console.log("Return URL loaded successfully");
  };

  const handleRetry = () => {
    console.log("Retrying payment initialization...");
    initializePayment();
  };

  // Show loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5C2D91" />
        <Text style={styles.loadingText}>Initializing payment...</Text>
        <Text style={styles.debugText}>
          Amount: NPR {parsedPaymentData?.amount || "N/A"}
        </Text>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Payment Initialization Failed</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show invalid state
  if (!paymentUrl || !pidx) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Invalid Payment Configuration</Text>
        <Text style={styles.errorText}>
          Payment URL: {paymentUrl ? "Available" : "Missing"}
          {"\n"}
          PIDX: {pidx ? pidx : "Missing"}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show WebView
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>
          Paying NPR {parsedPaymentData.amount}
        </Text>
        <Text style={styles.subHeaderText}>
          {parsedPaymentData.purchase_order_name}
        </Text>
        <Text style={styles.debugText}>PIDX: {pidx}</Text>
      </View>

      <PaymentWebView
        paymentUrl={paymentUrl}
        pidx={pidx}
        onPaymentResult={handlePaymentResult}
        onMessage={handleMessage}
        onReturn={handleReturn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#5C2D91",
    padding: 15,
    alignItems: "center",
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  subHeaderText: {
    color: "white",
    fontSize: 14,
    opacity: 0.9,
  },
  debugText: {
    color: "white",
    fontSize: 10,
    opacity: 0.7,
    marginTop: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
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
    backgroundColor: "#f5f5f5",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 10,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#5C2D91",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  backButton: {
    backgroundColor: "#666",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: "white",
    fontSize: 16,
  },
});
