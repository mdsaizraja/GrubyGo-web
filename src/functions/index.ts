
"use strict";

const { onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

// This function is now deprecated in favor of client-side listening.
// The logic will be kept here for reference but is no longer the primary mechanism.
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
        // The logic to find and assign a partner is now handled on the client-side listener
        // of the delivery partner's dashboard for immediate notification.
        console.log(`Order ${event.params.orderId} is now awaiting a delivery partner. Notifying available partners.`);
    }
});
