"use client";

import { useEffect, useMemo, useState } from "react";

import type { InvestmentBrief, ScenarioInputs, ScenarioKey, SupplierOffer } from "@/domain/types";
import { demoBrief, demoOffers, demoScenarios } from "@/data/demo-project";
import { buildDecisionAnalysis } from "@/lib/decision";
import { calculateAllOffers } from "@/lib/financials";

import { AppShell, type WorkspaceStep } from "./app-shell";
import { ComparisonPanel } from "./comparison";
import { DecisionBoardPanel } from "./decision-board";
import { ExecutiveMemoPanel } from "./executive-memo";
import { InvestmentBriefPanel } from "./investment-brief";
import { Landing } from "./landing";
import { OfferUploadPanel, type UploadStatus } from "./offer-upload";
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

const successStatuses: Record<SupplierOffer["id"], UploadStatus> = {
  northstar: "success",
  atlas: "success",
};

export function CapexLensApp() {
  const [inWorkspace, setInWorkspace] = useState(false);
  const [activeStep, setActiveStep] = useState<WorkspaceStep>("brief");
  const [brief, setBrief] = useState<InvestmentBrief>(demoBrief);
  const [activeOfferIds, setActiveOfferIds] = useState<SupplierOffer["id"][]>([
    "northstar",
    "atlas",
  ]);
  const [uploadStatuses, setUploadStatuses] =
    useState<Record<SupplierOffer["id"], UploadStatus>>(successStatuses);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("base");
  const [scenarioInputs, setScenarioInputs] = useState<ScenarioInputs>(demoScenarios.base);

  const activeOffers = useMemo(
    () => demoOffers.filter((offer) => activeOfferIds.includes(offer.id)),
    [activeOfferIds],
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
    setBrief(emptyBrief);
    setActiveOfferIds([]);
    setUploadStatuses({ northstar: "queued", atlas: "queued" });
    setScenarioKey("base");
    setScenarioInputs(demoScenarios.base);
    setActiveStep("brief");
    setInWorkspace(true);
  };

  const loadSample = () => {
    setBrief(demoBrief);
    setActiveOfferIds(["northstar", "atlas"]);
    setScenarioKey("base");
    setScenarioInputs(demoScenarios.base);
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
  };

  if (!inWorkspace) {
    return <Landing onLoadSample={loadSample} onStart={startFresh} />;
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
        <OfferUploadPanel
          activeOffers={activeOffers}
          allOffers={demoOffers}
          message={uploadMessage}
          onAddDemo={addDemoOffers}
          onContinue={() => setActiveStep("comparison")}
          onRealFile={(file) =>
            setUploadMessage(
              file
                ? `${file.name} was not uploaded. Live PDF extraction is intentionally disabled in Phase 1; use the synthetic sample offers.`
                : "No file was selected.",
            )
          }
          onRemove={removeOffer}
          statuses={uploadStatuses}
        />
      ) : null}

      {activeStep === "comparison" ? (
        <ComparisonPanel
          currency={brief.currency}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("offers")}
          onContinue={() => setActiveStep("scenarios")}
        />
      ) : null}

      {activeStep === "scenarios" ? (
        <ScenarioEnginePanel
          currency={brief.currency}
          inputs={scenarioInputs}
          metrics={metrics}
          offers={activeOffers}
          onBack={() => setActiveStep("offers")}
          onContinue={() => setActiveStep("decision")}
          onInputsChange={handleScenarioInput}
          onScenarioChange={(key, inputs) => {
            setScenarioKey(key);
            setScenarioInputs(inputs);
          }}
          scenarioKey={scenarioKey}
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
          onWeightsChange={(weights) => setBrief((current) => ({ ...current, weights }))}
          weights={brief.weights}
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
        />
      ) : null}
    </AppShell>
  );
}
