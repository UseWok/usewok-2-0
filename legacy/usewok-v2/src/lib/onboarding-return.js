export function restorePurchasePhase(requestedView, historyPhase) {
  return requestedView === "pricing" || (requestedView === "results" && historyPhase === "recommendation") ? "recommendation" : "results";
}