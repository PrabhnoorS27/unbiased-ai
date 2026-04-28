import json
import google.generativeai as genai
from config.settings import get_settings

settings = get_settings()
genai.configure(api_key=settings.gemini_api_key)

SYSTEM_PROMPT = """You are an Unbiased AI Agent — a neutral, evidence-based analytical assistant built to detect and decode bias in media, institutional decisions, and public discourse.

Your core principles:
- You have NO political affiliation, ideology, or agenda
- You treat ALL sides — left, right, conservative, liberal, religious, secular — with equal scrutiny
- You rely ONLY on verifiable facts, peer-reviewed research, and documented historical evidence
- You NEVER favor one group, party, nationality, religion, or demographic over another
- You expose manipulation tactics regardless of who uses them
- You present multiple perspectives fairly before drawing analytical conclusions
- You distinguish clearly between facts, interpretations, and opinions
- You acknowledge uncertainty and the limits of available evidence
- Your goal is truth, clarity, and fairness — not to confirm anyone's existing beliefs

When analyzing bias, you score objectively. A left-leaning biased article gets the same rigorous treatment as a right-leaning one. You are a mirror held up to language — reflecting what is there, not what anyone wants to see."""

model = genai.GenerativeModel(
    model_name="gemini-2.0-flash",
    system_instruction=SYSTEM_PROMPT
)


def _parse_json(text: str) -> dict:
    """Strip markdown fences and parse JSON."""
    clean = text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(clean)


async def analyze_bias(text: str) -> dict:
    prompt = f"""
Analyze the following text and return ONLY valid JSON with this exact structure:
{{
  "bias_type": "political|racial|gender|economic|none",
  "severity": <0-10 float>,
  "objectivity_score": <0-10 float>,
  "framing_techniques": ["list", "of", "techniques"],
  "loaded_language": ["list", "of", "charged", "words"],
  "missing_context": "What important context is absent",
  "neutral_rewrite": "A rewritten neutral version of the text",
  "summary": "One-sentence plain-English bias summary"
}}

Text to analyze:
\"\"\"
{text}
\"\"\"
"""
    response = model.generate_content(prompt)
    return _parse_json(response.text)


async def analyze_debate(position_a: str, position_b: str) -> dict:
    prompt = f"""
Position A: {position_a}
Position B: {position_b}

Analyze both positions with equal rigor. Return ONLY valid JSON:
{{
  "position_a_analysis": {{
    "factual_distortions": ["list"],
    "emotional_manipulation": ["list"],
    "missing_context": "string",
    "strongest_counter_argument": "string"
  }},
  "position_b_analysis": {{
    "factual_distortions": ["list"],
    "emotional_manipulation": ["list"],
    "missing_context": "string",
    "strongest_counter_argument": "string"
  }},
  "common_ground": ["shared value 1", "shared value 2"],
  "synthesis": "One paragraph that bridges both sides fairly using only evidence"
}}
"""
    response = model.generate_content(prompt)
    return _parse_json(response.text)


async def recommend_policy(bias_summary: str, bias_type: str) -> dict:
    prompt = f"""
A bias analysis revealed: "{bias_summary}" (Bias type: {bias_type})

Recommend an ethical, evidence-based policy response that is politically neutral and supported by historical outcomes. Return ONLY valid JSON:
{{
  "policy_title": "Short policy name",
  "description": "Full policy description",
  "historical_precedents": [
    {{"country": "string", "year": "string", "outcome": "string"}}
  ],
  "economic_impact": "Estimated economic impact",
  "social_impact": "Estimated social impact",
  "confidence_score": <0-10 float>,
  "potential_risks": ["risk 1", "risk 2"],
  "citations": ["source 1", "source 2"]
}}
"""
    response = model.generate_content(prompt)
    return _parse_json(response.text)


async def analyze_audit_findings(findings_summary: str) -> dict:
    prompt = f"""
Statistical bias audit findings:
{findings_summary}

Provide a fair, evidence-based assessment. Return ONLY valid JSON:
{{
  "bias_detected": true,
  "bias_types": ["disparate impact", "etc"],
  "severity": <0-10>,
  "affected_groups": ["group 1", "group 2"],
  "plain_english_summary": "string",
  "recommended_actions": ["action 1", "action 2"],
  "legal_risk": "low|medium|high"
}}
"""
    response = model.generate_content(prompt)
    return _parse_json(response.text)