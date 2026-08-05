import { useState } from "react";
import { 
  useRunAdvisory, 
  useListPlots,
  useGetPlot,
  getGetPlotQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Sprout, 
  Droplet,
  CloudLightning,
  TrendingUp,
  TableProperties,
  ArrowRight,
  MapPin,
  FileText
} from "lucide-react";
import type { AdvisoryResult, AdvisoryInputIrrigationMethod } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Advisory() {
  const { toast } = useToast();
  const { data: plots } = useListPlots();
  const advisoryMutation = useRunAdvisory();

  const [plotId, setPlotId] = useState<string>("none");
  const [cropName, setCropName] = useState("");
  const [growthStage, setGrowthStage] = useState("");
  const [fieldSize, setFieldSize] = useState("");
  const [irrigationMethod, setIrrigationMethod] = useState<AdvisoryInputIrrigationMethod | "none">("none");

  // Soil Data
  const [ph, setPh] = useState("");
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [organicMatter, setOrganicMatter] = useState("");

  const [result, setResult] = useState<AdvisoryResult | null>(null);

  const { data: selectedPlot } = useGetPlot(plotId, {
    query: {
      enabled: plotId !== "none",
      queryKey: getGetPlotQueryKey(plotId)
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName || !growthStage || !ph || !nitrogen || !phosphorus || !potassium || !fieldSize) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    advisoryMutation.mutate(
      {
        data: {
          crop_name: cropName,
          growth_stage: growthStage,
          field_size_acres: Number(fieldSize),
          irrigation_method: irrigationMethod !== "none" ? irrigationMethod as AdvisoryInputIrrigationMethod : undefined,
          plot_id: plotId !== "none" ? plotId : undefined,
          soil_data: {
            ph: Number(ph),
            nitrogen: Number(nitrogen),
            phosphorus: Number(phosphorus),
            potassium: Number(potassium),
            organic_matter_pct: organicMatter ? Number(organicMatter) : undefined,
          }
        }
      },
      {
        onSuccess: (data) => {
          setResult(data);
          toast({
            title: "Advisory Generated",
            description: "Your custom action plan is ready.",
          });
        },
        onError: (err) => {
          toast({
            title: "Failed to generate",
            description: err.error || "An error occurred.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-display font-semibold tracking-tight">Smart Advisory Generator</h1>
        <p className="text-muted-foreground">Generate tailored irrigation and fertilizer plans based on your soil health and crop stage.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Field Data</CardTitle>
                <CardDescription>Input current conditions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-foreground border-b border-border pb-1">Crop & Location</h4>
                  
                  <div className="space-y-2">
                    <Label htmlFor="plot_id">Farm Plot (Optional)</Label>
                    <Select value={plotId} onValueChange={setPlotId}>
                      <SelectTrigger id="plot_id">
                        <SelectValue placeholder="Select a plot" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not assigned</SelectItem>
                        {plots?.map(plot => (
                          <SelectItem key={plot.id} value={plot.id}>{plot.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {selectedPlot && (
                      <div className="mt-2 bg-muted/50 p-3 rounded-lg flex flex-col gap-1 text-sm border border-border">
                        <div className="font-medium text-foreground flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-primary" /> {selectedPlot.location}
                        </div>
                        <div className="text-muted-foreground flex items-center gap-1.5">
                          <Sprout className="h-3.5 w-3.5" /> {selectedPlot.soil_type} Soil • {selectedPlot.size_acres} Acres
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="crop_name">Crop Type *</Label>
                      <Input id="crop_name" value={cropName} onChange={e => setCropName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="growth_stage">Growth Stage *</Label>
                      <Input id="growth_stage" placeholder="e.g. Vegetative" value={growthStage} onChange={e => setGrowthStage(e.target.value)} required />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="field_size">Size (Acres) *</Label>
                      <Input id="field_size" type="number" step="0.1" value={fieldSize} onChange={e => setFieldSize(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="irrigation">Irrigation</Label>
                      <Select value={irrigationMethod} onValueChange={(val: any) => setIrrigationMethod(val)}>
                        <SelectTrigger id="irrigation">
                          <SelectValue placeholder="Method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Unknown</SelectItem>
                          <SelectItem value="Drip">Drip</SelectItem>
                          <SelectItem value="Sprinkler">Sprinkler</SelectItem>
                          <SelectItem value="Rainfed">Rainfed</SelectItem>
                          <SelectItem value="Flood">Flood</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-foreground border-b border-border pb-1">Soil Analysis</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ph">pH Level *</Label>
                      <Input id="ph" type="number" step="0.1" value={ph} onChange={e => setPh(e.target.value)} placeholder="0-14" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="om">Organic Matter %</Label>
                      <Input id="om" type="number" step="0.1" value={organicMatter} onChange={e => setOrganicMatter(e.target.value)} placeholder="Optional" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="nitrogen" className="text-xs">N (ppm) *</Label>
                      <Input id="nitrogen" type="number" value={nitrogen} onChange={e => setNitrogen(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phosphorus" className="text-xs">P (ppm) *</Label>
                      <Input id="phosphorus" type="number" value={phosphorus} onChange={e => setPhosphorus(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="potassium" className="text-xs">K (ppm) *</Label>
                      <Input id="potassium" type="number" value={potassium} onChange={e => setPotassium(e.target.value)} required />
                    </div>
                  </div>
                </div>

              </CardContent>
              <CardFooter>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={advisoryMutation.isPending}
                >
                  {advisoryMutation.isPending ? (
                    "Generating Plan..."
                  ) : (
                    <>
                      <Sprout className="h-4 w-4 mr-2" />
                      Generate Advisory
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-8">
          {!result && !advisoryMutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
              <div className="bg-primary/5 p-4 rounded-full mb-4">
                <FileText className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No Plan Generated</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Fill out the field data on the left to generate a comprehensive advisory plan including irrigation, fertilizers, and yield optimization.
              </p>
            </div>
          )}

          {advisoryMutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center rounded-xl bg-card border border-border">
              <div className="animate-spin bg-primary/20 p-4 rounded-full mb-4">
                <ArrowRight className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">Calculating Optimal Plan...</h3>
              <p className="text-sm text-muted-foreground mb-6">Processing soil data and crop requirements.</p>
            </div>
          )}

          {result && !advisoryMutation.isPending && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground">Action Plan</h2>
                  <p className="text-muted-foreground">{result.crop_name} • {result.growth_stage}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card className="border-t-4 border-t-blue-500">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-lg">
                      <Droplet className="h-5 w-5 mr-2 text-blue-500" />
                      Irrigation Schedule
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <span className="text-xs text-muted-foreground uppercase">Frequency</span>
                        <div className="font-semibold text-lg font-mono">Every {result.irrigation_schedule.frequency_days} Days</div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <span className="text-xs text-muted-foreground uppercase">Volume/Acre</span>
                        <div className="font-semibold text-lg font-mono">{result.irrigation_schedule.water_volume_liters_per_acre}L</div>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase">Best Time</span>
                      <div className="font-medium">{result.irrigation_schedule.best_time_of_day}</div>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase">Notes</span>
                      <p className="text-sm">{result.irrigation_schedule.notes}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-t-4 border-t-amber-500">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-lg">
                      <CloudLightning className="h-5 w-5 mr-2 text-amber-500" />
                      Climate Risks
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.climate_risks.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No immediate climate risks identified.</p>
                    ) : (
                      result.climate_risks.map((risk, i) => (
                        <div key={i} className="border-b border-border/50 pb-3 last:border-0 last:pb-0">
                          <h5 className="font-semibold text-sm mb-1">{risk.risk_factor}</h5>
                          <p className="text-sm text-muted-foreground">{risk.mitigation_strategy}</p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card className="border-t-4 border-t-primary">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <TableProperties className="h-5 w-5 mr-2 text-primary" />
                    Fertilizer Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                        <tr>
                          <th className="px-4 py-3 rounded-tl-lg">Phase</th>
                          <th className="px-4 py-3">Fertilizer Type</th>
                          <th className="px-4 py-3">Qty (kg/acre)</th>
                          <th className="px-4 py-3 rounded-tr-lg">Timing / Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.fertilizer_plan.map((plan, i) => (
                          <tr key={i} className="border-b border-border last:border-0">
                            <td className="px-4 py-3 font-medium">{plan.growth_phase}</td>
                            <td className="px-4 py-3">{plan.fertilizer_type}</td>
                            <td className="px-4 py-3 font-mono">{plan.quantity_kg_per_acre}</td>
                            <td className="px-4 py-3 text-muted-foreground">{plan.timing_notes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                    Yield Optimizations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {result.yield_optimizations.map((opt, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm bg-muted/30 p-3 rounded-lg border border-border/50">
                        <span className="text-primary font-bold mt-0.5">•</span>
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
