import { createBrowserRouter } from "react-router";
import { LoginPage }           from "./pages/LoginPage";
import { ClientDashboardPage } from "./pages/ClientDashboardPage";
import { BookingStep2Page }    from "./pages/BookingStep2Page";
import { ProfilePage }         from "./pages/ProfilePage";
import { BarberDashboardPage } from "./pages/BarberDashboardPage";
import { AdminDashboardPage }  from "./pages/AdminDashboardPage";

export const router = createBrowserRouter([
  { path: "/",                           Component: LoginPage },
  { path: "/login",                      Component: LoginPage },
  { path: "/cliente/dashboard",          Component: ClientDashboardPage },
  { path: "/cliente/agendamento/passo2", Component: BookingStep2Page },
  { path: "/perfil",                     Component: ProfilePage },
  { path: "/barbeiro/dashboard",         Component: BarberDashboardPage },
  { path: "/admin/dashboard",            Component: AdminDashboardPage },
]);
