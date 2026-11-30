
import axios from 'axios';

const FIRESTORE_PROJECT_ID = 'digital-oms-app';
const CITIZEN_STAGING_CODE = 'citizen_staging';

/**
 * Queries Firestore via HTTPS REST API for the document in 'mn'
 * where company_code == 'citizen_staging' and returns its base_url.
 */
export async function fetchBaseUrlFromFirebase(): Promise<string | null> {
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents:runQuery`;

    const response = await axios.post(
      endpoint,
      {
        structuredQuery: {
          from: [{ collectionId: 'mn' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'company_code' },
              op: 'EQUAL',
              value: { stringValue: CITIZEN_STAGING_CODE },
            },
          },
          limit: 1,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 5000,
      }
    );

    const results = response.data;
    if (Array.isArray(results) && results.length > 0 && results[0]?.document) {
      const doc = results[0].document;
      const rawUrl = doc.fields?.base_url?.stringValue;
      const url = rawUrl?.trim()?.replace(/\/+$/, '');

      if (url) {
        console.log('[Firebase REST] Fetched base_url for citizen_staging:', url);
        return url;
      }
      console.warn('[Firebase REST] Document found but base_url is empty.');
    } else {
      console.warn(
        '[Firebase REST] No document found with company_code == "citizen_staging" in mn collection.'
      );
    }
  } catch (err: any) {
    console.warn(
      '[Firebase REST] Failed to fetch base_url from Firestore:',
      err?.response?.data || err?.message || err
    );
  }

  return null;
}
