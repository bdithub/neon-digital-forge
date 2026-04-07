import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoaderProvider } from "@/contexts/LoaderContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import TrackingPage from "./pages/TrackingPage.tsx";
import ThankYouPage from "./pages/ThankYouPage.tsx";
import PublicPaymentPage from "./pages/PublicPaymentPage.tsx";
import BkashCallbackPage from "./pages/BkashCallbackPage.tsx";
import PaddleCallbackPage from "./pages/PaddleCallbackPage.tsx";
import AdminLayout from "./layouts/AdminLayout.tsx";
import ClientLayout from "./layouts/ClientLayout.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import ClientList from "./pages/admin/ClientList.tsx";
import ProjectList from "./pages/admin/ProjectList.tsx";
import InvoiceList from "./pages/admin/InvoiceList.tsx";
import PaymentManagement from "./pages/admin/PaymentManagement.tsx";
import AccountingDashboard from "./pages/admin/AccountingDashboard.tsx";
import ExpenseManagement from "./pages/admin/ExpenseManagement.tsx";
import PaymentSettings from "./pages/admin/PaymentSettings.tsx";
import WebsiteSettings from "./pages/admin/WebsiteSettings.tsx";
import AdminLiveChat from "./pages/admin/LiveChat.tsx";
import ChatSettings from "./pages/admin/ChatSettings.tsx";
import SeoSettings from "./pages/admin/SeoSettings.tsx";
import Announcements from "./pages/admin/Announcements.tsx";
import LiveChat from "./components/LiveChat.tsx";
import CustomCursor from "./components/CustomCursor.tsx";
import { SeoHead } from "./components/SeoHead.tsx";
import { useVisitorTracking } from "./hooks/useVisitorTracking.ts";
import ClientDashboard from "./pages/client/ClientDashboard.tsx";
import ClientProjects from "./pages/client/ClientProjects.tsx";
import ProjectDetail from "./pages/client/ProjectDetail.tsx";
import PaymentPage from "./pages/client/PaymentPage.tsx";

const queryClient = new QueryClient();

function AppContent() {
  useVisitorTracking();
  return (
    <>
      <CustomCursor />
      <SeoHead />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/track" element={<TrackingPage />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/pay/:token" element={<PublicPaymentPage />} />
        <Route path="/bkash-callback" element={<BkashCallbackPage />} />
        <Route path="/paddle-callback" element={<PaddleCallbackPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="clients" element={<ClientList />} />
          <Route path="projects" element={<ProjectList />} />
          <Route path="invoices" element={<InvoiceList />} />
          <Route path="payments" element={<PaymentManagement />} />
          <Route path="expenses" element={<ExpenseManagement />} />
          <Route path="accounting" element={<AccountingDashboard />} />
          <Route path="payment-settings" element={<PaymentSettings />} />
          <Route path="website" element={<WebsiteSettings />} />
          <Route path="live-chat" element={<AdminLiveChat />} />
          <Route path="chat-settings" element={<ChatSettings />} />
          <Route path="seo-settings" element={<SeoSettings />} />
          <Route path="announcements" element={<Announcements />} />

        </Route>

        <Route path="/client" element={<ClientLayout />}>
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="projects" element={<ClientProjects />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="payment/:invoiceId" element={<PaymentPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <LiveChat />
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LoaderProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </LoaderProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
