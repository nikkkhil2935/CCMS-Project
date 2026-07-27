import json
import re
import logging
from typing import Dict, Any, Optional
from groq import Groq, AsyncGroq
from app.config import settings

logger = logging.getLogger("groq_client")

class GroqClient:
    def __init__(self):
        self.client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        self.fast_model = settings.GROQ_MODEL_FAST
        self.smart_model = settings.GROQ_MODEL_SMART

    def _clean_json_string(self, raw_str: str) -> str:
        """Removes markdown code blocks if present in LLM response."""
        cleaned = raw_str.strip()
        if "```" in cleaned:
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned)
            if match:
                return match.group(1).strip()
        return cleaned

    async def generate_json(self, system_prompt: str, user_prompt: str, model: str = None) -> Dict[str, Any]:
        """Calls Groq and parses JSON output reliably."""
        selected_model = model or self.fast_model
        try:
            response = await self.client.chat.completions.create(
                model=selected_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.1,
                response_format={"type": "json_object"}
            )
            content = response.choices[0].message.content
            cleaned = self._clean_json_string(content)
            return json.loads(cleaned)
        except Exception as e:
            logger.warning(f"JSON mode failed or error on model {selected_model}: {e}. Retrying without response_format...")
            try:
                # Fallback to smart model if fast model fails
                fallback_model = self.smart_model if selected_model == self.fast_model else selected_model
                response = await self.client.chat.completions.create(
                    model=fallback_model,
                    messages=[
                        {"role": "system", "content": system_prompt + "\nIMPORTANT: Return ONLY a valid JSON object without any additional text."},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.1
                )
                content = response.choices[0].message.content
                cleaned = self._clean_json_string(content)
                return json.loads(cleaned)
            except Exception as ex:
                logger.error(f"Failed to generate JSON from Groq: {ex}")
                return {}

    async def generate_text(self, system_prompt: str, user_prompt: str, model: str = None) -> str:
        selected_model = model or self.fast_model
        try:
            response = await self.client.chat.completions.create(
                model=selected_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.3
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Groq text generation error: {e}")
            return "I'm sorry, I encountered an issue processing your request."

groq_service = GroqClient()
