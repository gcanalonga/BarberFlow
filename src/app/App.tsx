import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      {/* 🛡️ Adiciona o motor de notificações visuais no app todo */}
      <Toaster position="top-right" richColors />
    </>
  );
}