import { easypaisaConfig, type EasypaisaEnvironment, type EasypaisaPaymentRequest, type EasypaisaPaymentResponse, type EasypaisaTokenResponse } from "./config";

class EasypaisaService {
  private environment: EasypaisaEnvironment;
  private config: typeof easypaisaConfig["sandbox" | "production"];

  constructor(environment: EasypaisaEnvironment = "sandbox") {
    this.environment = environment;
    this.config = easypaisaConfig[environment];
  }

  /**
   * Get OAuth access token from Easypaisa
   */
  async getAccessToken(): Promise<string> {
    try {
      const response = await fetch(`${this.config.baseUrl}auth/realms/easypaisa/protocol/openid-connect/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          grant_type: "client_credentials",
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.statusText}`);
      }

      const data: EasypaisaTokenResponse = await response.json();
      return data.access_token;
    } catch (error) {
      console.error("Easypaisa token error:", error);
      throw error;
    }
  }

  /**
   * Initialize a payment transaction
   */
  async initiatePayment(paymentRequest: EasypaisaPaymentRequest): Promise<EasypaisaPaymentResponse> {
    try {
      const accessToken = await this.getAccessToken();

      const response = await fetch(`${this.config.baseUrl}eus/v1/s2s/txn/init`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          "x-ep-checkout-url": paymentRequest.returnUrl,
        },
        body: JSON.stringify({
          storeId: this.config.storeId,
          partnerTxnId: paymentRequest.referenceNumber,
          amount: paymentRequest.amount,
          currency: paymentRequest.currency,
          productTitle: paymentRequest.productTitle,
          returnUrl: paymentRequest.returnUrl,
          webhookUrl: paymentRequest.webhookUrl,
          additionalInfo: paymentRequest.additionalInfo,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Payment initiation failed: ${response.statusText}`);
      }

      const data: EasypaisaPaymentResponse = await response.json();
      return data;
    } catch (error) {
      console.error("Easypaisa payment initiation error:", error);
      throw error;
    }
  }

  /**
   * Verify payment status
   */
  async verifyPayment(referenceNumber: string): Promise<{ status: string; transactionId?: string }> {
    try {
      const accessToken = await this.getAccessToken();

      const response = await fetch(
        `${this.config.baseUrl}eus/v1/s2s/txn/status?partnerTxnId=${referenceNumber}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Status check failed: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        status: data.status || "UNKNOWN",
        transactionId: data.transactionId,
      };
    } catch (error) {
      console.error("Easypaisa verification error:", error);
      throw error;
    }
  }

  /**
   * Get checkout URL for redirect
   */
  getCheckoutUrl(checkoutUrl: string): string {
    return checkoutUrl;
  }
}

// Export singleton instance (use sandbox by default, switch to production in prod)
export const easypaisaService = new EasypaisaService(
  process.env.NODE_ENV === "production" ? "production" : "sandbox"
);

export default EasypaisaService;
