# **App Name**: AmplifyAuthConnect

## Core Features:

- User Authentication with AWS Cognito via Amplify: Implements user sign-up, sign-in, and sign-out functionality using AWS Cognito, integrated via AWS Amplify. Manages user sessions and authentication state.
- API Call on Successful Login: Automatically triggers an API call to a designated backend service upon successful user authentication, sending the JWT from Cognito as a Bearer token in the Authorization header.
- Profile Management: Allows users to view and manage their profile information stored in AWS Cognito (e.g., email, attributes).
- Forgot Password Flow: Enables users to reset their password via Cognito's forgot password flow, integrated into the app's UI.
- Session Handling: Manages user sessions, including token refresh and automatic sign-out after a period of inactivity. The app utilizes reasoning by LLM tool that decides if token is valid to renew.

## Style Guidelines:

- Primary color: Dark moss green (#4A7B52) evokes trust and security, important for authentication.
- Background color: Light beige (#F5F5DC) provides a neutral and clean backdrop.
- Accent color: Deep gold (#B8860B) highlights key interactive elements and actions.
- Font: 'Inter' sans-serif font for body and headlines gives a clean and modern user experience
- Use simple, outline-style icons for a clean and modern look. Icons should be related to authentication and profile management (e.g., lock, user).
- A clean, single-column layout with clear sections for login, signup, and profile management.
- Subtle transition animations for form elements and feedback messages enhance the user experience.