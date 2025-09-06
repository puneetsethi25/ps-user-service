import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ message: 'Unauthorized: No token provided' }, { status: 401 });
  }

  const token = authHeader.split(' ')[1];

  // In a real-world application, you would use a library like 'jose' or 'jsonwebtoken'
  // to verify the JWT's signature against your Cognito User Pool's public keys.
  // For this demo, we are simply checking for the presence of a token.
  if (token) {
    return NextResponse.json({ message: 'Success! You have accessed protected data from the backend.' });
  } else {
    return NextResponse.json({ message: 'Unauthorized: Invalid token format' }, { status: 401 });
  }
}
