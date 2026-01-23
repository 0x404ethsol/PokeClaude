import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Skills from "./pages/Skills";
import SkillTree from "./pages/SkillTree";
import Overworld from "./pages/Overworld";
import Battle from "./pages/Battle";
import GymBattle from "./pages/GymBattle";
import CreateGym from "./pages/CreateGym";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/tree" element={<SkillTree />} />
          <Route path="/overworld" element={<Overworld />} />
          <Route path="/battle" element={<Battle />} />
          <Route path="/gym-battle/:gymId" element={<GymBattle />} />
          <Route path="/create-gym" element={<CreateGym />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
