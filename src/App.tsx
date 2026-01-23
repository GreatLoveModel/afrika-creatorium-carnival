import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import WhatIsACC from "./pages/WhatIsACC";
import HowItWorks from "./pages/HowItWorks";
import ConnectWearable from "./pages/ConnectWearable";
import FanOnboarding from "./pages/onboarding/FanOnboarding";
import CreatorOnboarding from "./pages/onboarding/CreatorOnboarding";
import FanDashboard from "./pages/dashboard/FanDashboard";
import CreatorDashboard from "./pages/dashboard/CreatorDashboard";
import Voting from "./pages/Voting";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ConnectBloom from "./pages/ConnectBloom";
import BloomInvite from "./pages/BloomInvite";
import WearableStore from "./pages/WearableStore";
import Checkout from "./pages/Checkout";
import DemoSubmission from "./pages/DemoSubmission";
import Wallet from "./pages/Wallet";
import LiveEvent from "./pages/LiveEvent";
import Creatorium from "./pages/Creatorium";
import AdminSetup from "./pages/admin/AdminSetup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/what-is-acc" element={<WhatIsACC />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/connect-wearable" element={<ConnectWearable />} />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/signup" element={<Signup />} />
          <Route path="/onboarding/fan" element={<FanOnboarding />} />
          <Route path="/onboarding/creator" element={<CreatorOnboarding />} />
          <Route path="/onboarding/participant" element={<CreatorOnboarding />} />
          <Route path="/dashboard/fan" element={<FanDashboard />} />
          <Route path="/dashboard/creator" element={<CreatorDashboard />} />
          <Route path="/voting" element={<Voting />} />
          <Route path="/connect-bloom" element={<ConnectBloom />} />
          <Route path="/connect-bloom/invite" element={<BloomInvite />} />
          <Route path="/connect-bloom/invite/:code" element={<BloomInvite />} />
          <Route path="/store" element={<WearableStore />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/submit-demo" element={<DemoSubmission />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/live" element={<LiveEvent />} />
          <Route path="/live/:eventId" element={<LiveEvent />} />
          <Route path="/creatorium" element={<Creatorium />} />
          <Route path="/admin/setup" element={<AdminSetup />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
