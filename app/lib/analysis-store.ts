/**
 * Simple in-memory store to pass analysis results between screens
 * without stuffing huge JSON into URL/route params.
 */

let _analysisResult: any = null;

export function setAnalysisResult(data: any) {
  _analysisResult = data;
}

export function getAnalysisResult(): any {
  return _analysisResult;
}

export function clearAnalysisResult() {
  _analysisResult = null;
}