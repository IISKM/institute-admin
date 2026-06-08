import React from "react";
import { Navigate, Route, Routes } from "react-router";
import DashboardLayout from "./components/layout";

const OverviewPage = React.lazy(() => import("./overview"));
const UsersPage = React.lazy(() => import("./users"));
const MembersPage = React.lazy(() => import("./members"));
const FellowsPage = React.lazy(() => import("./fellows"));
const RequestsPage = React.lazy(() => import("./requests"));
const EventsPage = React.lazy(() => import("./events"));
const CreateEventPage = React.lazy(() => import("./events/create"));
const CertificatesPage = React.lazy(() => import("./certificates"));
const TransactionsPage = React.lazy(() => import("./transactions"));
const SettingsPage = React.lazy(() => import("./settings"));

const DashboardRoutes = () => {
  return (
    <DashboardLayout>
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="fellows" element={<FellowsPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/create" element={<CreateEventPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="payments" element={<Navigate to="/dashboard/transactions" replace />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default DashboardRoutes;
