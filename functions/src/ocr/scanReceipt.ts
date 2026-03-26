import * as functions from 'firebase-functions';

/**
 * Cloud Function: scanReceipt
 * Proxies receipt image to Mindee API for OCR extraction.
 * Mindee API key stored as Cloud Function env var (never in client).
 */
export const scanReceipt = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be signed in.');
  }

  const { imageUrl } = data;
  if (!imageUrl) {
    throw new functions.https.HttpsError('invalid-argument', 'imageUrl is required.');
  }

  // TODO: Check user scan count limit (free: 5/month)

  try {
    // TODO: Initialize Mindee client with API key from env
    // const mindeeClient = new mindee.Client({ apiKey: process.env.MINDEE_API_KEY });
    // const input = mindeeClient.docFromUrl(imageUrl);
    // const response = await mindeeClient.parse(mindee.product.ReceiptV5, input);
    // const items = response.document.inference.prediction.lineItems.map(...)

    // Placeholder response
    return {
      items: [],
      total: 0,
      tax: 0,
      message: 'OCR not yet configured. Set MINDEE_API_KEY in Cloud Functions env.',
    };
  } catch (error) {
    throw new functions.https.HttpsError('internal', 'OCR processing failed.');
  }
});
