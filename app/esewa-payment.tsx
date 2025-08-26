// app/esewa-payment.tsx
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
import EsewaPaymentWebView from "../components/EsewaPaymentWebView";
import esewaService from "../services/esewaService";

export default function EsewaPaymentScreen() {
  const { paymentData } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>(null);

  const parsedPaymentData = paymentData
    ? JSON.parse(paymentData as string)
    : null;

  useEffect(() => {
    console.log("eSewa payment screen mounted with data:", parsedPaymentData);
    if (parsedPaymentData) {
      initializePayment();
    } else {
      setError("No payment data provided");
      setLoading(false);
    }
  }, []);

  const initializePayment = async () => {
    console.log("Starting eSewa payment initialization...");
    setLoading(true);
    setError(null);

    try {
      // Generate unique transaction UUID
      const transaction_uuid = `${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      const paymentFormData = esewaService.generatePaymentFormData({
        amount: parsedPaymentData.amount,
        tax_amount: parsedPaymentData.tax_amount || 0,
        product_service_charge: parsedPaymentData.product_service_charge || 0,
        product_delivery_charge: parsedPaymentData.product_delivery_charge || 0,
        transaction_uuid,
        product_name: parsedPaymentData.product_name,
      });

      console.log("Generated form data:", paymentFormData);
      setFormData(paymentFormData);
    } catch (error: any) {
      console.error("Payment initialization error:", error);
      setError("Failed to initialize payment: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentResult = (result: any) => {
    console.log("eSewa Payment Result:", result);

    router.push({
      pathname: "/esewa-result",
      params: {
        paymentResult: JSON.stringify(result),
        paymentData: JSON.stringify(parsedPaymentData),
      },
    });
  };

  const handlePaymentError = (error: string) => {
    console.error("eSewa Payment Error:", error);

    Alert.alert("Payment Failed", error, [
      {
        text: "Retry",
        onPress: initializePayment,
      },
      {
        text: "Cancel",
        onPress: () => router.back(),
        style: "cancel",
      },
    ]);
  };

  const handleRetry = () => {
    console.log("Retrying eSewa payment initialization...");
    initializePayment();
  };

  // Show loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#60bb46" />
        <Text style={styles.loadingText}>Initializing eSewa payment...</Text>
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
  if (!formData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Invalid Payment Configuration</Text>
        <Text style={styles.errorText}>
          Failed to generate payment form data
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
          {parsedPaymentData.product_name || "Product Purchase"}
        </Text>
        <Text style={styles.debugText}>
          Transaction: {formData.transaction_uuid}
        </Text>
      </View>

      <EsewaPaymentWebView
        formData={formData}
        onPaymentResult={handlePaymentResult}
        onPaymentError={handlePaymentError}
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
    backgroundColor: "#60bb46",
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
    color: "#60bb46",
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
    backgroundColor: "#60bb46",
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
