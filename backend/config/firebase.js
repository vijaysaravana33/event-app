const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

let serviceAccount;

try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || 
    path.join(__dirname, '../config/firebase-service-account.json');
  
  serviceAccount = require(serviceAccountPath);
} catch (error) {
  console.warn('Firebase service account not found. Notifications will be disabled.');
}

if (serviceAccount && !admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const sendNotification = async (token, title, body, data = {}) => {
  if (!serviceAccount || !admin.apps.length) {
    console.warn('Firebase not initialized. Notification not sent.');
    return false;
  }

  const message = {
    notification: {
      title,
      body
    },
    data: {
      ...data,
      click_action: 'FLUTTER_NOTIFICATION_CLICK'
    },
    token
  };

  try {
    const response = await admin.messaging().send(message);
    console.log('Successfully sent notification:', response);
    return true;
  } catch (error) {
    console.error('Error sending notification:', error);
    return false;
  }
};

const sendNotificationToMultiple = async (tokens, title, body, data = {}) => {
  if (!serviceAccount || !admin.apps.length) {
    console.warn('Firebase not initialized. Notification not sent.');
    return false;
  }

  const message = {
    notification: {
      title,
      body
    },
    data: {
      ...data
    }
  };

  try {
    const response = await admin.messaging().sendEachForMulticast({
      tokens,
      ...message
    });
    console.log(`Successfully sent ${response.successCount} notifications`);
    return response;
  } catch (error) {
    console.error('Error sending notifications:', error);
    return false;
  }
};

module.exports = {
  sendNotification,
  sendNotificationToMultiple,
  admin
};

