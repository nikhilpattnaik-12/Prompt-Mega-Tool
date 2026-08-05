import { useState, useRef } from "react";
import { 
  useRunDiagnosis, 
  useListPlots,
  useGetPlot,
  getGetPlotQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  Image as ImageIcon, 
  X, 
  Leaf, 
  AlertCircle,
  FlaskConical,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Sprout,
  Microscope
} from "lucide-react";
import type { DiagnosticResult, DiagnoseInputImageMimeType } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Diagnose() {
  const { toast } = useToast();
  const { data: plots } = useListPlots();
  const diagnoseMutation = useRunDiagnosis();
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<DiagnoseInputImageMimeType | null>(null);
  
  const [cropName, setCropName] = useState("");
  const [notes, setNotes] = useState("");
  const [plotId, setPlotId] = useState<string>("none");
  
  const { data: selectedPlot } = useGetPlot(plotId, {
    query: {
      enabled: plotId !== "none",
      queryKey: getGetPlotQueryKey(plotId)
    }
  });

  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a JPEG, PNG, or WEBP image.",
        variant: "destructive"
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setImageMimeType(file.type as DiagnoseInputImageMimeType);

    const reader = new FileReader();
    reader.onloadend = () => {
      const resultString = reader.result as string;
      const base64Data = resultString.split(',')[1];
      setImageBase64(base64Data);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setImageMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64 || !imageMimeType || !cropName) {
      toast({
        title: "Missing fields",
        description: "Please provide an image and the crop name.",
        variant: "destructive"
      });
      return;
    }

    diagnoseMutation.mutate(
      { 
        data: {
          image_base64: imageBase64,
          image_mime_type: imageMimeType,
          crop_name: cropName,
          notes: notes || undefined,
          plot_id: plotId !== "none" ? plotId : undefined
        }
      },
      {
        onSuccess: (data) => {
          setResult(data);
          toast({
            title: "Analysis Complete",
            description: `Detected: ${data.condition_detected}`,
          });
        },
        onError: (err) => {
          toast({
            title: "Analysis Failed",
            description: err.error || "An error occurred during diagnosis.",
            variant: "destructive"
          });
        }
      }
    );
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Healthy': return "bg-green-500/10 text-green-700 border-green-500/20";
      case 'Low': return "bg-lime-500/10 text-lime-700 border-lime-500/20";
      case 'Medium': return "bg-amber-500/10 text-amber-700 border-amber-500/20";
      case 'High': return "bg-orange-500/10 text-orange-700 border-orange-500/20";
      case 'Critical': return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-display font-semibold tracking-tight">Disease Diagnostic Lab</h1>
        <p className="text-muted-foreground">Upload a photo of a leaf or plant to detect diseases and receive treatment plans.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Analysis Request</CardTitle>
                <CardDescription>Provide details about the affected crop.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Image Upload Area */}
                <div className="space-y-2">
                  <Label>Plant Image <span className="text-destructive">*</span></Label>
                  {!imagePreview ? (
                    <div 
                      className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="bg-primary/10 p-3 rounded-full mb-3">
                        <Upload className="h-6 w-6 text-primary" />
                      </div>
                      <p className="font-medium text-sm">Click to upload image</p>
                      <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, or WEBP</p>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/jpeg,image/png,image/webp" 
                        onChange={handleImageChange}
                      />
                    </div>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden border border-border group">
                      <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button type="button" variant="destructive" size="sm" onClick={clearImage}>
                          <X className="h-4 w-4 mr-1" /> Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crop_name">Crop Type <span className="text-destructive">*</span></Label>
                  <Input 
                    id="crop_name" 
                    placeholder="e.g. Tomato, Corn, Wheat" 
                    value={cropName} 
                    onChange={e => setCropName(e.target.value)} 
                    required 
                  />
                </div>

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

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea 
                    id="notes" 
                    placeholder="Describe any other symptoms or recent weather conditions..." 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                    rows={3} 
                  />
                </div>

              </CardContent>
              <CardFooter>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={diagnoseMutation.isPending || !imageBase64 || !cropName}
                >
                  {diagnoseMutation.isPending ? (
                    <>Analyzing Image...</>
                  ) : (
                    <>
                      <Microscope className="h-4 w-4 mr-2" />
                      Run Diagnostic
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7">
          {!result && !diagnoseMutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
              <div className="bg-primary/5 p-4 rounded-full mb-4">
                <ImageIcon className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">Awaiting Analysis</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Upload a plant image and fill out the details on the left. The AI will analyze the leaf for pathogens, pests, or deficiencies.
              </p>
            </div>
          )}

          {diagnoseMutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center rounded-xl bg-card border border-border">
              <div className="animate-pulse bg-primary/20 p-4 rounded-full mb-4">
                <Microscope className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">AI is analyzing your image...</h3>
              <p className="text-sm text-muted-foreground mb-6">Cross-referencing symptoms with botanical databases.</p>
              <Progress value={65} className="w-full max-w-xs h-2" />
            </div>
          )}

          {result && !diagnoseMutation.isPending && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <Card className="overflow-hidden border-t-4 border-t-primary">
                <div className="bg-muted/30 p-6 border-b border-border flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-background border border-border text-muted-foreground">
                        {result.crop_name}
                      </span>
                      <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full border ${getSeverityBadge(result.severity_level)}`}>
                        {result.severity_level} Severity
                      </span>
                    </div>
                    <h2 className="text-2xl font-display font-bold text-foreground">
                      {result.condition_detected}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground mb-1">Confidence</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold font-mono">
                        {Math.round(result.confidence_score * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                <CardContent className="p-6">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    Observed Symptoms
                  </h4>
                  <ul className="grid sm:grid-cols-2 gap-2 mb-6">
                    {result.symptoms.map((symptom, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{symptom}</span>
                      </li>
                    ))}
                  </ul>

                  <Tabs defaultValue="chemical" className="w-full">
                    <TabsList className="w-full grid grid-cols-2 mb-4">
                      <TabsTrigger value="chemical" className="data-[state=active]:text-primary">
                        <FlaskConical className="h-4 w-4 mr-2" /> Chemical
                      </TabsTrigger>
                      <TabsTrigger value="organic" className="data-[state=active]:text-green-600">
                        <Leaf className="h-4 w-4 mr-2" /> Organic
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="chemical" className="space-y-4">
                      {result.treatment_chemical.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">No chemical treatments recommended.</p>
                      ) : (
                        result.treatment_chemical.map((treatment, i) => (
                          <div key={i} className="bg-card border border-border rounded-lg p-4">
                            <h5 className="font-semibold text-primary mb-1">{treatment.product_name}</h5>
                            <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                              <div>
                                <span className="text-muted-foreground block text-xs">Dosage</span>
                                {treatment.dosage}
                              </div>
                              <div>
                                <span className="text-muted-foreground block text-xs">Method</span>
                                {treatment.application_method}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </TabsContent>

                    <TabsContent value="organic" className="space-y-4">
                      {result.treatment_organic.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">No organic treatments recommended.</p>
                      ) : (
                        result.treatment_organic.map((treatment, i) => (
                          <div key={i} className="bg-card border border-green-500/20 rounded-lg p-4">
                            <h5 className="font-semibold text-green-700 mb-1">{treatment.solution_name}</h5>
                            <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                              <div>
                                <span className="text-muted-foreground block text-xs">Preparation</span>
                                {treatment.preparation}
                              </div>
                              <div>
                                <span className="text-muted-foreground block text-xs">Frequency</span>
                                {treatment.frequency}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </TabsContent>
                  </Tabs>

                  <div className="mt-8 pt-6 border-t border-border">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                      Preventative Measures
                    </h4>
                    <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                      {result.preventative_measures.map((measure, i) => (
                        <li key={i}>{measure}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
