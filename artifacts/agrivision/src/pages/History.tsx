import { useState } from "react";
import { 
  useListPlots, 
  useGetPlotHistory, 
  useCreatePlot,
  useListDiagnostics,
  getGetPlotHistoryQueryKey,
  getListPlotsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { 
  History as HistoryIcon,
  Plus,
  MapPin,
  Map,
  Sprout,
  Calendar,
  Microscope,
  FileText,
  AlertTriangle,
  Globe
} from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: plots, isLoading: plotsLoading } = useListPlots();
  const createPlot = useCreatePlot();

  // If null, we are showing global view
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newPlot, setNewPlot] = useState({ name: "", location: "", size_acres: "", soil_type: "" });

  const { data: history, isLoading: historyLoading } = useGetPlotHistory(selectedPlotId || "", {
    query: {
      enabled: !!selectedPlotId,
      queryKey: getGetPlotHistoryQueryKey(selectedPlotId || "")
    }
  });

  const { data: globalDiagnostics, isLoading: globalLoading } = useListDiagnostics(
    { limit: 20 },
    {
      query: {
        enabled: selectedPlotId === null
      }
    }
  );

  const handleCreatePlot = (e: React.FormEvent) => {
    e.preventDefault();
    createPlot.mutate(
      {
        data: {
          name: newPlot.name,
          location: newPlot.location,
          size_acres: Number(newPlot.size_acres),
          soil_type: newPlot.soil_type
        }
      },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListPlotsQueryKey() });
          setIsCreateOpen(false);
          setNewPlot({ name: "", location: "", size_acres: "", soil_type: "" });
          setSelectedPlotId(data.id);
          toast({ title: "Plot Created", description: "New farm plot registered successfully." });
        },
        onError: (err) => {
          toast({ title: "Error", description: err.error || "Failed to create plot", variant: "destructive" });
        }
      }
    );
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Healthy': return "bg-green-500/10 text-green-700";
      case 'Low': return "bg-lime-500/10 text-lime-700";
      case 'Medium': return "bg-amber-500/10 text-amber-700";
      case 'High': return "bg-orange-500/10 text-orange-700";
      case 'Critical': return "bg-destructive/10 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-display font-semibold tracking-tight flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <HistoryIcon className="h-6 w-6" />
            </div>
            Farm Logs
          </h1>
          <p className="text-muted-foreground">Track historical diagnostics and advisories across your farm plots.</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Register Plot
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreatePlot}>
              <DialogHeader>
                <DialogTitle>Register New Plot</DialogTitle>
                <DialogDescription>Add a new field to track diagnostics and advisories.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Plot Name</Label>
                  <Input id="name" value={newPlot.name} onChange={e => setNewPlot({...newPlot, name: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" placeholder="e.g. North Field" value={newPlot.location} onChange={e => setNewPlot({...newPlot, location: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="size">Size (Acres)</Label>
                    <Input id="size" type="number" step="0.1" value={newPlot.size_acres} onChange={e => setNewPlot({...newPlot, size_acres: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="soil">Soil Type</Label>
                    <Input id="soil" placeholder="e.g. Loam" value={newPlot.soil_type} onChange={e => setNewPlot({...newPlot, soil_type: e.target.value})} required />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createPlot.isPending}>Save Plot</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Sidebar List */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Map className="h-5 w-5 text-muted-foreground" /> Your Plots
          </h3>
          
          <Card 
            className={`cursor-pointer transition-all hover-elevate ${selectedPlotId === null ? 'border-primary shadow-sm bg-primary/5' : 'hover:border-primary/50'}`}
            onClick={() => setSelectedPlotId(null)}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-muted p-2 rounded-lg">
                <Globe className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Global View</h4>
                <p className="text-xs text-muted-foreground">All recent diagnostics</p>
              </div>
            </CardContent>
          </Card>

          {plotsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)}
            </div>
          ) : plots?.length === 0 ? (
            <div className="text-center p-8 border border-dashed rounded-xl text-muted-foreground">
              No plots registered yet.
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2">
              {plots?.map(plot => (
                <Card 
                  key={plot.id} 
                  className={`cursor-pointer transition-all hover-elevate ${selectedPlotId === plot.id ? 'border-primary shadow-sm bg-primary/5' : 'hover:border-primary/50'}`}
                  onClick={() => setSelectedPlotId(plot.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-base text-foreground">{plot.name}</h4>
                      <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{plot.size_acres} ac</span>
                    </div>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {plot.location}</div>
                      <div className="flex items-center gap-1.5"><Sprout className="h-3 w-3" /> {plot.soil_type} Soil</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Detail View */}
        <div className="lg:col-span-8">
          {selectedPlotId === null ? (
            // GLOBAL VIEW
            globalLoading ? (
              <div className="h-[400px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
                  <h2 className="text-2xl font-display font-bold">Global Diagnostics</h2>
                  <p className="text-sm text-muted-foreground mt-1">Recent diagnostics across all unregistered and registered plots.</p>
                </div>

                {globalDiagnostics?.length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground bg-muted/30 rounded-xl border border-border">No recent diagnostics found.</div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {globalDiagnostics?.map((diag, i) => (
                      <AccordionItem value={`gdiag-${i}`} key={diag.id} className="bg-card border border-border rounded-xl mb-3 px-4 shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline py-4">
                          <div className="flex items-center justify-between w-full pr-4 text-left">
                            <div>
                              <h4 className="font-semibold text-foreground text-lg">{diag.condition_detected}</h4>
                              <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                <span>{diag.crop_name}</span>
                                <span>•</span>
                                <span>{format(new Date(diag.created_at), 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityBadge(diag.severity_level)} border-current/20`}>
                              {diag.severity_level}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-6 pt-2 border-t border-border">
                          <div className="grid md:grid-cols-2 gap-6 mt-4">
                            <div>
                              <h5 className="font-medium mb-2 text-sm uppercase text-muted-foreground">Symptoms</h5>
                              <ul className="list-disc pl-5 space-y-1 text-sm">
                                {diag.symptoms.map((s, idx) => <li key={idx}>{s}</li>)}
                              </ul>
                            </div>
                            <div>
                              <h5 className="font-medium mb-2 text-sm uppercase text-muted-foreground">Treatment</h5>
                              <div className="space-y-3 text-sm">
                                {diag.treatment_chemical.slice(0, 1).map((t, idx) => (
                                  <div key={`chem-${idx}`} className="bg-primary/5 p-2 rounded border border-primary/20">
                                    <span className="font-semibold text-primary">{t.product_name}</span> (Chemical)
                                    <div className="text-xs text-muted-foreground mt-1">{t.dosage} - {t.application_method}</div>
                                  </div>
                                ))}
                                {diag.treatment_organic.slice(0, 1).map((t, idx) => (
                                  <div key={`org-${idx}`} className="bg-green-500/5 p-2 rounded border border-green-500/20">
                                    <span className="font-semibold text-green-700">{t.solution_name}</span> (Organic)
                                    <div className="text-xs text-muted-foreground mt-1">{t.frequency}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </div>
            )
          ) : historyLoading ? (
            // PLOT VIEW LOADING
            <div className="h-[400px] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : history ? (
            // PLOT VIEW LOADED
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm">
                <div>
                  <h2 className="text-2xl font-display font-bold">{history.plot.name}</h2>
                  <p className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                    <span><MapPin className="inline h-3 w-3 mr-1" />{history.plot.location}</span>
                    <span><Calendar className="inline h-3 w-3 mr-1" />Added {format(new Date(history.plot.created_at), 'MMM yyyy')}</span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-mono font-bold text-primary">{history.plot.size_acres}</div>
                  <div className="text-xs text-muted-foreground uppercase">Acres</div>
                </div>
              </div>

              <Tabs defaultValue="diagnostics" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="diagnostics">
                    <Microscope className="h-4 w-4 mr-2" /> Diagnostics ({history.diagnostics.length})
                  </TabsTrigger>
                  <TabsTrigger value="advisories">
                    <FileText className="h-4 w-4 mr-2" /> Advisories ({history.advisories.length})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="diagnostics" className="space-y-4">
                  {history.diagnostics.length === 0 ? (
                    <div className="text-center p-8 text-muted-foreground bg-muted/30 rounded-xl border border-border">No diagnostic history found for this plot.</div>
                  ) : (
                    <Accordion type="single" collapsible className="w-full">
                      {history.diagnostics.map((diag, i) => (
                        <AccordionItem value={`diag-${i}`} key={diag.id} className="bg-card border border-border rounded-xl mb-3 px-4 shadow-sm overflow-hidden">
                          <AccordionTrigger className="hover:no-underline py-4">
                            <div className="flex items-center justify-between w-full pr-4 text-left">
                              <div>
                                <h4 className="font-semibold text-foreground text-lg">{diag.condition_detected}</h4>
                                <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                  <span>{diag.crop_name}</span>
                                  <span>•</span>
                                  <span>{format(new Date(diag.created_at), 'MMM d, yyyy')}</span>
                                </div>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityBadge(diag.severity_level)} border-current/20`}>
                                {diag.severity_level}
                              </span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pb-6 pt-2 border-t border-border">
                            <div className="grid md:grid-cols-2 gap-6 mt-4">
                              <div>
                                <h5 className="font-medium mb-2 text-sm uppercase text-muted-foreground">Symptoms</h5>
                                <ul className="list-disc pl-5 space-y-1 text-sm">
                                  {diag.symptoms.map((s, idx) => <li key={idx}>{s}</li>)}
                                </ul>
                              </div>
                              <div>
                                <h5 className="font-medium mb-2 text-sm uppercase text-muted-foreground">Recommended Treatments</h5>
                                <div className="space-y-3 text-sm">
                                  {diag.treatment_chemical.map((t, idx) => (
                                    <div key={`chem-${idx}`} className="bg-primary/5 p-2 rounded border border-primary/20">
                                      <span className="font-semibold text-primary">{t.product_name}</span> (Chemical)
                                      <div className="text-xs text-muted-foreground mt-1">{t.dosage} - {t.application_method}</div>
                                    </div>
                                  ))}
                                  {diag.treatment_organic.map((t, idx) => (
                                    <div key={`org-${idx}`} className="bg-green-500/5 p-2 rounded border border-green-500/20">
                                      <span className="font-semibold text-green-700">{t.solution_name}</span> (Organic)
                                      <div className="text-xs text-muted-foreground mt-1">{t.frequency}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </TabsContent>

                <TabsContent value="advisories" className="space-y-4">
                  {history.advisories.length === 0 ? (
                    <div className="text-center p-8 text-muted-foreground bg-muted/30 rounded-xl border border-border">No advisory history found for this plot.</div>
                  ) : (
                    <Accordion type="single" collapsible className="w-full">
                      {history.advisories.map((adv, i) => (
                        <AccordionItem value={`adv-${i}`} key={adv.id} className="bg-card border border-border rounded-xl mb-3 px-4 shadow-sm overflow-hidden">
                          <AccordionTrigger className="hover:no-underline py-4">
                            <div className="flex items-center justify-between w-full pr-4 text-left">
                              <div>
                                <h4 className="font-semibold text-foreground text-lg">{adv.crop_name} Advisory</h4>
                                <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                  <span>Stage: {adv.growth_stage}</span>
                                  <span>•</span>
                                  <span>{format(new Date(adv.created_at), 'MMM d, yyyy')}</span>
                                </div>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pb-6 pt-2 border-t border-border">
                            <div className="space-y-6 mt-4">
                              <div className="grid sm:grid-cols-2 gap-4">
                                <div className="bg-muted/30 p-4 rounded-lg border border-border">
                                  <h5 className="font-medium text-sm mb-3 uppercase text-muted-foreground">Irrigation Plan</h5>
                                  <div className="text-sm space-y-2">
                                    <div className="flex justify-between">
                                      <span>Frequency:</span>
                                      <span className="font-mono font-medium">{adv.irrigation_schedule.frequency_days} Days</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Volume:</span>
                                      <span className="font-mono font-medium">{adv.irrigation_schedule.water_volume_liters_per_acre}L/acre</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Timing:</span>
                                      <span className="font-medium">{adv.irrigation_schedule.best_time_of_day}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-muted/30 p-4 rounded-lg border border-border">
                                  <h5 className="font-medium text-sm mb-3 uppercase text-muted-foreground">Yield Focus</h5>
                                  <ul className="list-disc pl-4 space-y-1 text-sm text-muted-foreground">
                                    {adv.yield_optimizations.slice(0, 3).map((y, idx) => (
                                      <li key={idx}>{y}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div>
                                <h5 className="font-medium text-sm mb-3 uppercase text-muted-foreground">Fertilizer Schedule</h5>
                                <div className="overflow-x-auto rounded-lg border border-border">
                                  <table className="w-full text-sm">
                                    <thead className="bg-muted text-muted-foreground">
                                      <tr>
                                        <th className="p-2 text-left font-medium">Phase</th>
                                        <th className="p-2 text-left font-medium">Type</th>
                                        <th className="p-2 text-right font-medium">Qty (kg/ac)</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                      {adv.fertilizer_plan.map((plan, idx) => (
                                        <tr key={idx}>
                                          <td className="p-2">{plan.growth_phase}</td>
                                          <td className="p-2">{plan.fertilizer_type}</td>
                                          <td className="p-2 text-right font-mono">{plan.quantity_kg_per_acre}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center text-center text-muted-foreground">
              <AlertTriangle className="h-8 w-8 mb-2 opacity-50" />
              <p>Failed to load history.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
