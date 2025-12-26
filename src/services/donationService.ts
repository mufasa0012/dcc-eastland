
'use server';

import { getDb } from '@/lib/firebase-admin';

export interface Donation {
  id: string;
  amount: number;
  note: string;
  phone?: string;
  date: string; // Storing date as ISO string
}

export type DonationInput = Omit<Donation, 'id'>;

const getDonationsCollection = async () => {
    const db = await getDb();
    if (!db) return null;
    return db.collection('donations');
};

export async function getDonations(): Promise<Donation[]> {
  try {
    const donationsCollection = await getDonationsCollection();
    if (!donationsCollection) return [];
    
    const snapshot = await donationsCollection.orderBy('date', 'desc').get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation));
  } catch (error) {
    console.error("Error fetching donations:", error);
    return [];
  }
}

export async function addDonation(donation: DonationInput): Promise<{ success: boolean; message: string }> {
  try {
     const donationsCollection = await getDonationsCollection();
    if (!donationsCollection) {
        return { success: false, message: "Database not configured." };
    }
    if (donation.amount <= 0) {
        return { success: false, message: "Amount must be greater than zero." };
    }
    await donationsCollection.add(donation);
    return { success: true, message: "Donation added successfully." };
  } catch (error) {
      console.error("Error adding donation:", error);
      return { success: false, message: "Failed to add donation." };
  }
}

export async function deleteDonation(id: string): Promise<{ success: boolean; message: string }> {
  try {
    const donationsCollection = await getDonationsCollection();
    if (!donationsCollection) {
        return { success: false, message: "Database not configured." };
    }
    await donationsCollection.doc(id).delete();
    return { success: true, message: "Donation deleted successfully." };
  } catch (error) {
    console.error("Error deleting donation:", error);
    return { success: false, message: "Failed to delete donation." };
  }
}
