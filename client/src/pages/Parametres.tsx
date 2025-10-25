import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Building2, Bell, Shield, Database } from "lucide-react";
import { toast } from "sonner";

export default function Parametres() {
  const handleSaveGeneral = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast.success("Paramètres généraux sauvegardés");
  };

  const handleSaveNotifications = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast.success("Paramètres de notifications sauvegardés");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-1">Configuration de l'application GMAO CTM</p>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">
              <Settings className="h-4 w-4 mr-2" />
              Général
            </TabsTrigger>
            <TabsTrigger value="entreprise">
              <Building2 className="h-4 w-4 mr-2" />
              Entreprise
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="securite">
              <Shield className="h-4 w-4 mr-2" />
              Sécurité
            </TabsTrigger>
            <TabsTrigger value="donnees">
              <Database className="h-4 w-4 mr-2" />
              Données
            </TabsTrigger>
          </TabsList>

          {/* Général */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres généraux</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveGeneral} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="langue">Langue de l'interface</Label>
                      <Input id="langue" defaultValue="Français" disabled />
                    </div>
                    <div>
                      <Label htmlFor="fuseau">Fuseau horaire</Label>
                      <Input id="fuseau" defaultValue="Africa/Casablanca" disabled />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="devise">Devise</Label>
                      <Input id="devise" defaultValue="MAD (Dirham marocain)" disabled />
                    </div>
                    <div>
                      <Label htmlFor="format-date">Format de date</Label>
                      <Input id="format-date" defaultValue="JJ/MM/AAAA" disabled />
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button type="submit">Sauvegarder les modifications</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Entreprise */}
          <TabsContent value="entreprise">
            <Card>
              <CardHeader>
                <CardTitle>Informations de l'entreprise</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>Nom de l'entreprise</Label>
                    <Input defaultValue="Compagnie de Transports au Maroc (CTM)" disabled />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Secteur d'activité</Label>
                      <Input defaultValue="Transport routier de voyageurs" disabled />
                    </div>
                    <div>
                      <Label>Effectif</Label>
                      <Input defaultValue="2500+ employés" disabled />
                    </div>
                  </div>

                  <div>
                    <Label>Siège social</Label>
                    <Input defaultValue="Casablanca, Maroc" disabled />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Téléphone</Label>
                      <Input defaultValue="+212 522 541 010" disabled />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input defaultValue="contact@ctm.ma" disabled />
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                    <p className="text-sm text-blue-800">
                      <strong>Note:</strong> Les informations de l'entreprise sont configurées au niveau système.
                      Contactez l'administrateur pour les modifier.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveNotifications} className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">Demandes d'intervention urgentes</h3>
                        <p className="text-sm text-gray-600">
                          Recevoir une notification pour les demandes prioritaires
                        </p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-5 w-5" />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">Ordres de travail en retard</h3>
                        <p className="text-sm text-gray-600">
                          Alerte lorsqu'un OT dépasse sa date prévue
                        </p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-5 w-5" />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">Stock faible</h3>
                        <p className="text-sm text-gray-600">
                          Notification quand une pièce atteint le seuil minimum
                        </p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-5 w-5" />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">Contrats expirant</h3>
                        <p className="text-sm text-gray-600">
                          Alerte 30 jours avant l'expiration d'un contrat
                        </p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-5 w-5" />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">Maintenance prédictive</h3>
                        <p className="text-sm text-gray-600">
                          Alertes basées sur l'analyse prédictive des pannes
                        </p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button type="submit">Sauvegarder les préférences</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sécurité */}
          <TabsContent value="securite">
            <Card>
              <CardHeader>
                <CardTitle>Sécurité et accès</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Authentification</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      L'authentification est gérée via Manus OAuth pour une sécurité optimale.
                    </p>
                    <Button variant="outline" disabled>
                      Configurer OAuth
                    </Button>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Gestion des rôles</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Définir les permissions pour les rôles administrateur et utilisateur.
                    </p>
                    <Button variant="outline" disabled>
                      Gérer les rôles
                    </Button>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Journal d'audit</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Consulter l'historique des actions effectuées dans le système.
                    </p>
                    <Button variant="outline" disabled>
                      Voir le journal
                    </Button>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                    <p className="text-sm text-yellow-800">
                      <strong>Sécurité:</strong> Les fonctionnalités de sécurité avancées sont réservées
                      aux administrateurs système.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Données */}
          <TabsContent value="donnees">
            <Card>
              <CardHeader>
                <CardTitle>Gestion des données</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Sauvegarde automatique</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Les données sont sauvegardées automatiquement toutes les 24 heures.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" disabled>
                        Configurer la sauvegarde
                      </Button>
                      <Button variant="outline" disabled>
                        Sauvegarder maintenant
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Export de données</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Exporter les données de la GMAO au format Excel ou CSV.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" disabled>
                        Exporter en Excel
                      </Button>
                      <Button variant="outline" disabled>
                        Exporter en CSV
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Archivage</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Archiver les données anciennes pour optimiser les performances.
                    </p>
                    <Button variant="outline" disabled>
                      Gérer l'archivage
                    </Button>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                    <p className="text-sm text-green-800">
                      <strong>Base de données:</strong> Toutes les données sont stockées de manière sécurisée
                      dans une base MySQL/TiDB avec chiffrement.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

