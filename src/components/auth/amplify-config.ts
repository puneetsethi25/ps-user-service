// This file configures AWS Amplify for your application.
// IMPORTANT: You must replace the placeholder values below with your actual AWS Cognito User Pool details.
// You can also set these values in your environment variables.

const amplifyConfig = {
  Auth: {
    Cognito: {
      // REQUIRED - Your Amazon Cognito User Pool ID
      userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || 'YOUR_USER_POOL_ID',
      // REQUIRED - Your Amazon Cognito Web Client ID
      userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID || 'YOUR_USER_POOL_CLIENT_ID',
    }
  }
};

export default amplifyConfig;
