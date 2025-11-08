'use server';

import { firestore } from 'firebase-admin';
import { mockProducts } from './mock-data';

// This is a server-side script to upload mock data to Firestore.
// It should only be run once.
export async function uploadMockData() {
  try {
    const productsCollection = firestore().collection('products');
    const snapshot = await productsCollection.get();
    
    if (!snapshot.empty) {
      console.log('Products collection is not empty. Skipping mock data upload.');
      return { success: true, message: "Products already exist."};
    }

    console.log('Uploading mock products to Firestore...');
    const batch = firestore().batch();
    mockProducts.forEach((product) => {
      const docRef = productsCollection.doc(); // Auto-generate ID
      batch.set(docRef, product);
    });
    await batch.commit();
    console.log('Mock data uploaded successfully.');
    return { success: true, message: "Mock data uploaded."};
  } catch (error) {
    console.error('Error uploading mock data:', error);
    return { success: false, message: 'Error uploading mock data.' };
  }
}
