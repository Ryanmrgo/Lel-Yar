import { createBrowserRouter } from 'react-router';
import { RootLayout } from './components/RootLayout';
import { Dashboard } from './components/Dashboard';
import { AICropDoctor } from './components/AICropDoctor';
import { MarketPricingDashboard } from './components/MarketPricingDashboard';
import { EducationHub } from './components/EducationHub';
import { PrivacyCenter } from './components/PrivacyCenter';
import { Community } from './components/Community';
import { ExpertConsultationChat } from './components/ExpertConsultationChat';
import { AIAdvisorChat } from './components/AIAdvisorChat';
import { Onboarding } from './components/Onboarding';
import { LoginSignUp } from './components/LoginSignUp';
import { LoginSuccess } from './components/LoginSuccess';
import { OTPVerification } from './components/OTPVerification';
import { CreatePassword } from './components/CreatePassword';
import { CreateProfile } from './components/CreateProfile';
import { AccountProfile } from './components/AccountProfile';
import { AboutLelya } from './components/AboutLelya';
import { AccountGuidePage } from './components/AccountGuidePage';
import { WelcomePage } from './components/WelcomePage';
import { GuestOnly, RequireAuth } from './components/auth/RouteGuards';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: WelcomePage,
  },
  {
    Component: GuestOnly,
    children: [
      { path: '/welcome', Component: WelcomePage },
      {
        path: '/onboarding',
        Component: Onboarding,
      },
      {
        path: '/login',
        Component: LoginSignUp,
      },
      {
        path: '/login-success',
        Component: LoginSuccess,
      },
      {
        path: '/verify-otp',
        Component: OTPVerification,
      },
    ],
  },
  {
    Component: RequireAuth,
    children: [
      {
        path: '/create-password',
        Component: CreatePassword,
      },
      {
        path: '/create-profile',
        Component: CreateProfile,
      },
    ],
  },
  {
    path: '/about',
    Component: AboutLelya,
  },
  {
    path: '/account-guide',
    Component: AccountGuidePage,
  },
  {
    Component: RequireAuth,
    children: [
      {
        path: '/app',
        Component: RootLayout,
        children: [
          { index: true, Component: Dashboard },
          { path: 'doctor', Component: AICropDoctor },
          { path: 'community', Component: Community },
          { path: 'expert-consultation', Component: ExpertConsultationChat },
          { path: 'market', Component: MarketPricingDashboard },
          { path: 'learn', Component: EducationHub },
          { path: 'privacy', Component: PrivacyCenter },
          { path: 'ai-advisor', Component: AIAdvisorChat },
          { path: 'account', Component: AccountProfile },
        ],
      },
    ],
  },
]);