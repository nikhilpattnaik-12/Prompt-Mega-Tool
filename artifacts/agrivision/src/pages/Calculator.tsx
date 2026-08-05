import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calculator as CalcIcon, Info } from "lucide-react";

export default function Calculator() {
  const [currentN, setCurrentN] = useState<number>(20);
  const [currentP, setCurrentP] = useState<number>(15);
  const [currentK, setCurrentK] = useState<number>(40);

  const [targetN, setTargetN] = useState<number>(60);
  const [targetP, setTargetP] = useState<number>(30);
  const [targetK, setTargetK] = useState<number>(80);

  const calculations = useMemo(() => {
    // 1 ppm = ~2 lbs/acre
    const nNeedLbs = Math.max(0, targetN - currentN) * 2;
    const pNeedLbs = Math.max(0, targetP - currentP) * 2;
    const kNeedLbs = Math.max(0, targetK - currentK) * 2;

    // DAP (18-46-0) provides P and N
    const dapLbs = pNeedLbs / 0.46;
    const dapNProvided = dapLbs * 0.18;
    
    // Urea (46-0-0) provides remaining N
    const ureaLbs = Math.max(0, nNeedLbs - dapNProvided) / 0.46;
    
    // MOP (0-0-60) provides K
    const mopLbs = kNeedLbs / 0.60;

    // Assuming 50kg bags (~110 lbs)
    const BAG_WEIGHT_LBS = 110.23;
    
    return {
      dapBags: (dapLbs / BAG_WEIGHT_LBS).toFixed(1),
      ureaBags: (ureaLbs / BAG_WEIGHT_LBS).toFixed(1),
      mopBags: (mopLbs / BAG_WEIGHT_LBS).toFixed(1),
      nNeedLbs: nNeedLbs.toFixed(0),
      pNeedLbs: pNeedLbs.toFixed(0),
      kNeedLbs: kNeedLbs.toFixed(0)
    };
  }, [currentN, currentP, currentK, targetN, targetP, targetK]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-display font-semibold tracking-tight flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <CalcIcon className="h-6 w-6" />
          </div>
          Nutrient & Fertilizer Calculator
        </h1>
        <p className="text-muted-foreground">Instantly compute required fertilizer bags based on current and target soil parameters.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle>Soil Parameters</CardTitle>
            <CardDescription>Adjust current and target N-P-K values (ppm)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Nitrogen */}
            <div className="space-y-6 bg-muted/30 p-4 rounded-xl border border-border">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold text-primary">Nitrogen (N)</Label>
                <div className="text-xs text-muted-foreground font-mono">Deficit: {calculations.nNeedLbs} lbs/acre</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Current: {currentN} ppm</span>
                </div>
                <Slider 
                  value={[currentN]} 
                  max={200} 
                  step={1} 
                  onValueChange={(v) => setCurrentN(v[0])} 
                  className="[&_[role=slider]]:bg-primary"
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground font-medium">Target: {targetN} ppm</span>
                </div>
                <Slider 
                  value={[targetN]} 
                  max={200} 
                  step={1} 
                  onValueChange={(v) => setTargetN(v[0])} 
                  className="[&_[role=slider]]:bg-primary"
                />
              </div>
            </div>

            {/* Phosphorus */}
            <div className="space-y-6 bg-muted/30 p-4 rounded-xl border border-border">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold text-secondary">Phosphorus (P)</Label>
                <div className="text-xs text-muted-foreground font-mono">Deficit: {calculations.pNeedLbs} lbs/acre</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Current: {currentP} ppm</span>
                </div>
                <Slider 
                  value={[currentP]} 
                  max={200} 
                  step={1} 
                  onValueChange={(v) => setCurrentP(v[0])} 
                  className="[&_[role=slider]]:bg-secondary"
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground font-medium">Target: {targetP} ppm</span>
                </div>
                <Slider 
                  value={[targetP]} 
                  max={200} 
                  step={1} 
                  onValueChange={(v) => setTargetP(v[0])} 
                  className="[&_[role=slider]]:bg-secondary"
                />
              </div>
            </div>

            {/* Potassium */}
            <div className="space-y-6 bg-muted/30 p-4 rounded-xl border border-border">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold text-accent-foreground">Potassium (K)</Label>
                <div className="text-xs text-muted-foreground font-mono">Deficit: {calculations.kNeedLbs} lbs/acre</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Current: {currentK} ppm</span>
                </div>
                <Slider 
                  value={[currentK]} 
                  max={400} 
                  step={1} 
                  onValueChange={(v) => setCurrentK(v[0])} 
                  className="[&_[role=slider]]:bg-accent-foreground"
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground font-medium">Target: {targetK} ppm</span>
                </div>
                <Slider 
                  value={[targetK]} 
                  max={400} 
                  step={1} 
                  onValueChange={(v) => setTargetK(v[0])} 
                  className="[&_[role=slider]]:bg-accent-foreground"
                />
              </div>
            </div>
            
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-card/50 backdrop-blur border-2 border-primary/20 sticky top-6">
            <CardHeader>
              <CardTitle className="text-xl">Required Application</CardTitle>
              <CardDescription>Bags per Acre (assuming 50kg bags)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-border shadow-sm">
                <div>
                  <h4 className="font-semibold text-lg text-primary">Urea</h4>
                  <p className="text-sm text-muted-foreground">46-0-0 (Nitrogen)</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-display font-bold font-mono">{calculations.ureaBags}</div>
                  <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Bags / Acre</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-border shadow-sm">
                <div>
                  <h4 className="font-semibold text-lg text-secondary">DAP</h4>
                  <p className="text-sm text-muted-foreground">18-46-0 (Phosphorus + N)</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-display font-bold font-mono">{calculations.dapBags}</div>
                  <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Bags / Acre</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-border shadow-sm">
                <div>
                  <h4 className="font-semibold text-lg text-accent-foreground">MOP</h4>
                  <p className="text-sm text-muted-foreground">0-0-60 (Potassium)</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-display font-bold font-mono">{calculations.mopBags}</div>
                  <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Bags / Acre</div>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg flex items-start gap-3 mt-8">
                <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Calculations assume 1 ppm equals approximately 2 lbs/acre of nutrient requirement. DAP applications are factored into the Urea nitrogen requirement to prevent over-application.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
