import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { MapPin, Bus, Wrench, Building2, Navigation } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix pour les icônes Leaflet avec Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Icônes personnalisées pour les différents types de marqueurs
const createCustomIcon = (color: string, icon: string) => {
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 40px;
        height: 40px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          font-size: 20px;
          color: white;
        ">${icon}</span>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

const busIcon = createCustomIcon("#3b82f6", "🚌");
const siteIcon = createCustomIcon("#10b981", "🏢");
const interventionIcon = createCustomIcon("#f59e0b", "🔧");

// Composant pour centrer la carte
function MapCenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function SIG() {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "bus" | "sites" | "interventions">("all");
  const [mapCenter, setMapCenter] = useState<[number, number]>([33.5731, -7.5898]); // Casablanca par défaut

  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: ordres } = trpc.ordresTravail.getAll.useQuery();

  // Filtrer les équipements avec position GPS
  const busWithLocation = equipements?.filter(
    (eq) => eq.latitude && eq.longitude && eq.statut === "operationnel"
  );

  // Filtrer les sites avec position GPS
  const sitesWithLocation = sites?.filter((site) => site.latitude && site.longitude);

  // Interventions récentes avec localisation
  const interventionsWithLocation = ordres
    ?.filter((ordre) => ordre.statut === "termine" && ordre.equipementId)
    .map((ordre) => {
      const equipement = equipements?.find((eq) => eq.id === ordre.equipementId);
      const site = sites?.find((s) => s.id === equipement?.siteId);
      return {
        ...ordre,
        equipement,
        site,
        latitude: site?.latitude,
        longitude: site?.longitude,
      };
    })
    .filter((intervention) => intervention.latitude && intervention.longitude)
    .slice(0, 20); // Limiter à 20 dernières interventions

  const stats = {
    totalBus: busWithLocation?.length || 0,
    totalSites: sitesWithLocation?.length || 0,
    totalInterventions: interventionsWithLocation?.length || 0,
  };

  const centerOnLocation = (lat: string, lng: string) => {
    setMapCenter([parseFloat(lat), parseFloat(lng)]);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SIG - Géolocalisation</h1>
          <p className="text-gray-600 mt-1">Système d'Information Géographique CTM</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card
            className={`cursor-pointer transition-all ${
              selectedFilter === "bus" ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => setSelectedFilter(selectedFilter === "bus" ? "all" : "bus")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Bus className="h-4 w-4 text-blue-600" />
                Autocars géolocalisés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.totalBus}</div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              selectedFilter === "sites" ? "ring-2 ring-green-500" : ""
            }`}
            onClick={() => setSelectedFilter(selectedFilter === "sites" ? "all" : "sites")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-green-600" />
                Sites CTM
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.totalSites}</div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              selectedFilter === "interventions" ? "ring-2 ring-orange-500" : ""
            }`}
            onClick={() =>
              setSelectedFilter(selectedFilter === "interventions" ? "all" : "interventions")
            }
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-orange-600" />
                Interventions récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{stats.totalInterventions}</div>
            </CardContent>
          </Card>
        </div>

        {/* Carte interactive */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Carte du Maroc - Réseau CTM
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMapCenter([33.5731, -7.5898])}
              >
                <Navigation className="h-4 w-4 mr-2" />
                Centrer sur Casablanca
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[600px] rounded-lg overflow-hidden border">
              <MapContainer
                center={mapCenter}
                zoom={6}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapCenter center={mapCenter} />

                {/* Marqueurs des autocars */}
                {(selectedFilter === "all" || selectedFilter === "bus") &&
                  busWithLocation?.map((bus) => (
                    <Marker
                      key={`bus-${bus.id}`}
                      position={[parseFloat(bus.latitude!), parseFloat(bus.longitude!)]}
                      icon={busIcon}
                    >
                      <Popup>
                        <div className="p-2">
                          <h3 className="font-bold text-blue-600 flex items-center gap-2">
                            <Bus className="h-4 w-4" />
                            {bus.nom}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">Code: {bus.code}</p>
                          <p className="text-sm text-gray-600">
                            Compteur: {bus.compteurValeur?.toLocaleString()} {bus.compteurUnite}
                          </p>
                          <Badge className="mt-2 bg-green-100 text-green-800">
                            {bus.statut}
                          </Badge>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                {/* Marqueurs des sites */}
                {(selectedFilter === "all" || selectedFilter === "sites") &&
                  sitesWithLocation?.map((site) => (
                    <Marker
                      key={`site-${site.id}`}
                      position={[parseFloat(site.latitude!), parseFloat(site.longitude!)]}
                      icon={siteIcon}
                    >
                      <Popup>
                        <div className="p-2">
                          <h3 className="font-bold text-green-600 flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            {site.nom}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">{site.adresse}</p>
                          <p className="text-sm text-gray-600">
                            {site.ville}, {site.pays}
                          </p>
                          {site.codePostal && (
                            <p className="text-sm text-gray-600">CP: {site.codePostal}</p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                {/* Marqueurs des interventions */}
                {(selectedFilter === "all" || selectedFilter === "interventions") &&
                  interventionsWithLocation?.map((intervention) => (
                    <Marker
                      key={`intervention-${intervention.id}`}
                      position={[
                        parseFloat(intervention.latitude!),
                        parseFloat(intervention.longitude!),
                      ]}
                      icon={interventionIcon}
                    >
                      <Popup>
                        <div className="p-2">
                          <h3 className="font-bold text-orange-600 flex items-center gap-2">
                            <Wrench className="h-4 w-4" />
                            {intervention.titre}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            OT: {intervention.numero}
                          </p>
                          <p className="text-sm text-gray-600">
                            Équipement: {intervention.equipement?.nom}
                          </p>
                          <p className="text-sm text-gray-600">
                            Site: {intervention.site?.nom}
                          </p>
                          <p className="text-sm text-gray-600">
                            Date: {intervention.dateDebut ? new Date(intervention.dateDebut).toLocaleDateString("fr-FR") : "N/A"}
                          </p>
                          <Badge className="mt-2 bg-orange-100 text-orange-800">
                            {intervention.type}
                          </Badge>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
              </MapContainer>
            </div>
          </CardContent>
        </Card>

        {/* Légende */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Légende de la carte</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  🚌
                </div>
                <span className="text-sm">Autocars en service</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white">
                  🏢
                </div>
                <span className="text-sm">Sites CTM</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white">
                  🔧
                </div>
                <span className="text-sm">Interventions récentes</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

