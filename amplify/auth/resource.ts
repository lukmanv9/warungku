// Amplify Gen 2 Auth — Cognito; owner-only login, customers need no login.
import { defineAuth } from '@aws-amplify/backend';
export const auth = defineAuth({ loginWith: { email: true } });
