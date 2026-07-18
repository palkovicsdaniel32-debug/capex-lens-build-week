"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { DecisionNarrative } from "@/domain/real-offers";
import type { InvestmentBrief, ScenarioInputs, ScenarioKey, SupplierOffer } from "@/domain/types";
import { demoBrief, demoOffers, demoScenarios } from "@/data/demo-project";
import { buildDecisionAnalysis } from "@/lib/decision";
import { calculateAllOffers } from "@/lib/financials";
import { buildDecisionExplanationInput, mapNormalizedOffers } from "@/lib/real-offer-mapping";
import { SubmissionGuard } from "@/lib/submission-guard";

import { AppShell, type WorkspaceStep } from "./app-shell";
import { ComparisonPanel } from "./comparison";
import { DecisionBoardPanel } from "./decision-board";
import { ExecutiveMemoPanel } from "./executive-memo";
import { InvestmentBriefPanel } from "./investment-brief";
import { Landing } from "./landing";
import { OfferUploadPanel, type UploadStatus } from "./offer-upload";
import {
  ApprovedRealOfferPanel,
  RealOfferIntake,
  type ConfirmedRealOffers,
} from "./real-offer-intake";
import { ScenarioEnginePanel } from "./scenario-engine";

const emptyBrief: InvestmentBrief = {
  name: "",
  category: "Machinery & Equipment",
  currency: "USD",
  budget: 0,
  horizonYears: 5,
  decisionDeadline: "",
  businessObjective: "",
  weights: { financial: 50, completeness: 18, risk: 20, delivery: 12 },
};

const successStatuses: Record<string, UploadStatus> = {
  northstar: "success",
  atlas: "success",
};

const realScenario: ScenarioInputs = {
  discountRate: 8,
  annualSavings: 0,
  annualAdditionalRevenue: 0,
  annualOperatingCost: 0,
  residualValue: 0,
  analysisHorizon: 5,
};

export function CapexLensApp() {
  const [inWorkspace, setInWorkspace] = useState(false);
  const [showRealIntake, setShowRealIntake] = useState(false);
  const [analysisSource, setAnalysisSource] = useState<"demo" | "real">("demo");
  const [activeStep, setActiveStep] = useState<WorkspaceStep>("brief");
  const [brief, setBrief] = useState<InvestmentBrief>(demoBrief);
  const [offerCatalog, setOfferCatalog] = useState<SupplierOffer[]>(demoOffers);
  const [realCorrectionCount, setRealCorrectionCount] = useState(0);
  const [activeOfferIds, setActiveOfferIds] = useState<SupplierOffer["id"][]>([
    "northstar",
    "atlas",
  ]);
  const [uploadStatuses, setUploadStatuses] =
    useState<Record<string, UploadStatus>>(successStatuses);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("base");
  const [scenarioInputs, setScenarioInputs] = useState<ScenarioInputs>(demoScenarios.base);
  const [decisionNarrative, setDecisionNarrative] = useState<DecisionNarrative | null>(null);
  const [explanationError, setExplanationError] = useState<string | null>(null);
  const [isPreparingDecision, setIsPreparingDecision] = useState(false);
  const decisionGuard = useRef(new SubmissionGuard());

  const activeOffers = useMemo(
    () => offerCatalog.filter((offer) => activeOfferIds.includes(offer.id)),
    [activeOfferIds, offerCatalog],
  );
  const metrics = useMemo(
    () => calculateAllOffers(activeOffers, scenarioInputs),
    [activeOffers, scenarioInputs],
  );
  const decision = useMemo(
    () =>
      activeOffers.length >= 2 ? buildDecisionAnalysis(activeOffers, metrics, brief.weights) : null,
    [activeOffers, brief.weights, metrics],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [activeStep, inWorkspace]);

  const simulateProcessing = (ids: SupplierOffer["id"][]) => {
    setUploadMessage(null);
    setUploadStatuses((current) => {
      const next = { ...current };
      ids.forEach((id) => {
        next[id] = "processing";
      });
      return next;
    });
    window.setTimeout(() => {
      setUploadStatuses((current) => {
        const next = { ...current };
        ids.forEach((id) => {
          next[id] = "success";
        });
        return next;
      });
    }, 1300);
  };

  const startFresh = () => {
    setAnalysisSource("demo");
    setOfferCatalog(demoOffers);
    setBrief(emptyBrief);
    setActiveOfferIds([]);
    setUploadStatuses({ northstar: "queued", atlas: "queued" });
    setScenarioKey("base");
    setScenarioInputs(demoScenarios.base);
    setDecisionNarrative(null);
    setExplanationError(null);
    setActiveStep("brief");
    setInWorkspace(true);
  };

  const loadSample = () => {
    setAnalysisSource("demo");
    setOfferCatalog(demoOffers);
    setBrief(demoBrief);
    setActiveOfferIds(["northstar", "atlas"]);
    setScenarioKey("base");
    setScenarioInputs(demoScenarios.base);
    setDecisionNarrative(null);
    setExplanationError(null);
    setActiveStep("brief");
    setInWorkspace(true);
    simulateProcessing(["northstar", "atlas"]);
  };

  const addDemoOffers = () => {
    const missingIds = demoOffers
      .map((offer) => offer.id)
      .filter((id) => !activeOfferIds.includes(id));
    if (missingIds.length === 0) {
      setUploadMessage("Both Phase 1 sample offers are already in the analysis.");
      return;
    }
    setActiveOfferIds((current) => [...current, ...missingIds]);
    simulateProcessing(missingIds);
  };

  const removeOffer = (id: SupplierOffer["id"]) => {
    setActiveOfferIds((current) => current.filter((item) => item !== id));
    setUploadMessage(null);
  };

  const handleScenarioInput = (inputs: ScenarioInputs) => {
    setScenarioInputs(inputs);
    setScenarioKey("custom");
    if (analysisSource === "real") {
      setDecisionNarrative(null);
      setExplanationError(null);
    }
  };

  const handleRealConfirmed = (result: ConfirmedRealOffers) => {
    const mappedOffers = mapNormalizedOffers(
      result.offers,
      result.corrections,
      result.documentSizes,
    );
    const currency = result.offers[0]?.currency;
    setOfferCatalog(mappedOffers);
    setActiveOfferIds(mappedOffers.map((offer) => offer.id));
    setUploadStatuses(Object.fromEntries(mappedOffers.map((offer) => [offer.id, "success"])));
    setRealCorrectionCount(result.corrections.length);
    setAnalysisSource("real");
    setBrief({
      ...emptyBrief,
      name: "Supplier offer comparison",
      category: "Other",
      currency: currency === "EUR" || currency === "GBP" ? currency : "USD",
    });
    setScenarioKey("base");
    setScenarioInputs(realScenario);
    setDecisionNarrative(null);
    setExplanationError(null);
    setActiveStep("brief");
    setShowRealIntake(false);
    setInWorkspace(true);
  };

  const openDecision = async () => {
    if (analysisSource === "demo" || !decision) {
      setActiveStep("decision");
      return;
    }
    if (decisionNarrative) {
      setActiveStep("decision");
      return;
    }
    if (!decisionGuard.current.tryStart()) return;
    setIsPreparingDecision(true);
    setExplanationError(null);
    try {
      const payload = buildDecisionExplanationInput(
        activeOffers,
        metrics,
        decision,
        scenarioInputs,
      );
      const response = await fetch("/api/real-offers/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as {
        narrative?: DecisionNarrative;
        error?: string;
      };
      if (!response.ok || !body.narrative) {
        throw new Error(body.error || "The qualitative explanation could not be prepared.");
      }
      setDecisionNarrative(body.narrative);
    } catch (caught) {
      setExplanationError(
        caught instanceof Error
          ? `${caught.message} The deterministic decision remains available.`
          : "The AI explanation is unavailable. The deterministic decision remains available.",
      );
    } finally {
      setIsPreparingDecision(false);
      decisionGuard.current.finish();
      setActiveStep("decision");
    }
  };

  if (showRealIntake) {
    return (
      <RealOfferIntake
        onCancel={() => setShowRealIntake(false)}
        onConfirmed={handleRealConfirmed}
      />
    );
  }

  if (!inWorkspace) {
    return (
      <Landing
        onLoadSample={loadSample}
        onStart={startFresh}
        onStartReal={() => setShowRealIntake(true)}
      />
    );
  }

  return (
    <AppShell
      activeStep={activeStep}
      onExit={() => setInWorkspace(false)}
      onNavigate={setActiveStep}
      projectName={brief.name}
    >
      {activeStep === "brief" ? (
        <InvestmentBriefPanel
          brief={brief}
          onChange={setBrief}
          onContinue={() => {
            setScenarioInputs((current) => ({ ...current, analysisHorizon: brief.horizonYears }));
            setActiveStep("offers");
          }}
        />
      ) : null}

      {activeStep === "offers" ? (
        analysisSource === "real" ? (
          <ApprovedRealOfferPanel
            correctionCount={realCorrectionCount}
            offers={activeOffers}
            onContinue={() => setActiveStep("comparison")}
          />
        ) : (
          <OfferUploadPanel
            activeOffers={activeOffers}
            allOffers={demoOffers}
            message={uploadMessage}
            onAddDemo={addDemoOffers}
            onContinue={() => setActiveStep("comparison")}
            onRealFile={(file) =>
              setUploadMessage(
                file
                  ? `${file.name} was not uploaded in the Phase 1 workspace. Return home and choose “Analyze two PDF offers” for the protected Phase 2 path.`
                  : "No file was selected.",
              )
            }
            onRemove={removeOffer}
            statuses={uploadStatuses}
          />
        )
      ) : null}

      {activeStep === "comparison" ? (
        <ComparisonPanel
          currency={brief.currency}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("offers")}
          onContinue={() => setActiveStep("scenarios")}
          source={analysisSource}
        />
      ) : null}

      {activeStep === "scenarios" ? (
        <ScenarioEnginePanel
          currency={brief.currency}
          inputs={scenarioInputs}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("offers")}
          onContinue={openDecision}
          onInputsChange={handleScenarioInput}
          onScenarioChange={(key, inputs) => {
            setScenarioKey(key);
            setScenarioInputs({ ...inputs, analysisHorizon: brief.horizonYears });
            if (analysisSource === "real") {
              setDecisionNarrative(null);
              setExplanationError(null);
            }
          }}
          scenarioKey={scenarioKey}
          source={analysisSource}
          isContinuing={isPreparingDecision}
        />
      ) : null}

      {activeStep === "decision" ? (
        <DecisionBoardPanel
          currency={brief.currency}
          decision={decision}
          horizon={scenarioInputs.analysisHorizon}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("scenarios")}
          onContinue={() => setActiveStep("memo")}
          onWeightsChange={(weights) => {
            setBrief((current) => ({ ...current, weights }));
            if (analysisSource === "real" && decisionNarrative) {
              setDecisionNarrative(null);
              setExplanationError(
                "Decision weights changed after the AI explanation was prepared, so that explanation is hidden. The ranking below is current and deterministic.",
              );
            }
          }}
          weights={brief.weights}
          narrative={decisionNarrative}
          explanationError={explanationError}
          source={analysisSource}
        />
      ) : null}

      {activeStep === "memo" ? (
        <ExecutiveMemoPanel
          brief={brief}
          decision={decision}
          inputs={scenarioInputs}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("decision")}
          narrative={decisionNarrative}
          source={analysisSource}
        />
      ) : null}
    </AppShell>
  );
}
