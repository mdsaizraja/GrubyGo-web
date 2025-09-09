
"use strict";

const { onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

exports.matchOrderToPartner = onDocumentUpdated("orders/{orderId}", async (event) => {
    const change = event.data;
    if (!change) {
        console.log("No data associated with the event");
        return;
    }

    const beforeData = change.before.data();
    const afterData = change.after.data();

    // Check if the status has changed to 'Awaiting Delivery Partner'
    if (beforeData.status !== 'Awaiting Delivery Partner' && afterData.status === 'Awaiting Delivery Partner') {
        const orderId = event.params.orderId;
        const pincode = afterData.pincode;

        if (!pincode) {
            console.log(`Order ${orderId} has no pincode, cannot assign partner.`);
            return;
        }

        try {
            // Find available partners in that pincode
            const partnersSnapshot = await db.collection('delivery-partners')
                .where('pincode', '==', pincode)
                .where('availability', '==', 'online')
                .where('approvalStatus', '==', 'approved')
                .limit(1) // Get the first available partner
                .get();

            if (partnersSnapshot.empty) {
                console.log(`No available delivery partners found for pincode ${pincode} for order ${orderId}.`);
                // Optional: set a timeout to reject the order if no partner is found soon
                return;
            }

            const partnerDoc = partnersSnapshot.docs[0];
            const partnerId = partnerDoc.id;

            // Assign the partner to the order and update status
            await db.collection('orders').doc(orderId).update({
                deliveryPartnerId: partnerId,
                status: 'Processing'
            });

            console.log(`Assigned delivery partner ${partnerId} to order ${orderId}.`);

        } catch (error) {
            console.error(`Error matching partner for order ${orderId}:`, error);
        }
    }
});
