import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import EquipementDetail from "./pages/details/EquipementDetail";
import DemandeDetail from "./pages/details/DemandeDetail";
import PieceDetail from "./pages/details/PieceDetail";
import ValorisationStock from "./pages/ValorisationStock";
import OrdreTravailDetail from "@/pages/details/OrdreTravailDetail";
import PlanMaintenanceDetail from "@/pages/details/PlanMaintenanceDetail";
import ContratDetail from "./pages/details/ContratDetail";
import Equipements from "./pages/Equipements";
import OrdresTravail from "./pages/OrdresTravail";
import RapportsEnriched from "./pages/RapportsEnriched";
import Demandes from "./pages/Demandes";
import Stock from "./pages/Stock";
import Contrats from "./pages/Contrats";
import Sites from "./pages/Sites";
import PlansMaintenancePage from "./pages/PlansMaintenancePage";
import MaintenancePredictive from "./pages/MaintenancePredictive";
import Fournisseurs from "./pages/Fournisseurs";
import Utilisateurs from "./pages/Utilisateurs";
import Achats from "./pages/Achats";
import Parametres from "./pages/Parametres";
import SIG from "./pages/SIG";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/equipements/:id" component={EquipementDetail} />
      <Route path="/demandes/:id" component={DemandeDetail} />
      <Route path="/pieces/:id" component={PieceDetail} />
      <Route path="/valorisation-stock" component={ValorisationStock} />
      <Route path="/ordres-travail/:id" component={OrdreTravailDetail} />
      <Route path="/plans-maintenance/:id" component={PlanMaintenanceDetail} />
      <Route path="/contrats/:id" component={ContratDetail} />
      <Route path={"/equipements"} component={Equipements} />
      <Route path={"/ordres-travail"} component={OrdresTravail} />
      <Route path={"/rapports"} component={RapportsEnriched} />
      <Route path={"/demandes"} component={Demandes} />
      <Route path={"/stock"} component={Stock} />
      <Route path={"/contrats"} component={Contrats} />
      <Route path={"/sites"} component={Sites} />
      <Route path={"/maintenance-preventive"} component={PlansMaintenancePage} />
      <Route path={"/maintenance-predictive"} component={MaintenancePredictive} />
      <Route path={"/fournisseurs"} component={Fournisseurs} />
      <Route path={"/utilisateurs"} component={Utilisateurs} />
      <Route path={"/achats"} component={Achats} />
      <Route path={"/parametres"} component={Parametres} />
      <Route path={"/sig"} component={SIG} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

