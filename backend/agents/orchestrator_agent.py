from typing import Dict, Any, Optional
import logging
import time

from agents.language_agent import language_agent
from agents.retrieval_agent import retrieval_agent
from agents.llm_agent import llm_agent
from agents.location_agent import location_agent 
from models.schemas import LocationInfo
from services.cache_service import CacheService
from services.database_service import DatabaseService

logger = logging.getLogger(__name__)

class OrchestratorAgent:
    """
    Main Orchestrator Agent (Compliance: Slide 16 Dataflow Diagram).
    Handles the end-to-end query pipeline:
    1. Language detection & translation (Multilingual NLP Agent)
    2. Context retrieval (Location Context Agent)
    3. Knowledge Retrieval (Knowledge Retrieval Agent)
    4. Reasoning & Response (XAI Reasoning Agent)
    """
    
    def __init__(self):
        self.cache = CacheService()
        self.db = DatabaseService()
        logger.info("Orchestrator Agent initialized with Mock Redis & Postgres services.")

    async def process(
        self, 
        query: str, 
        location_context: Optional[str] = None, 
        target_language: str = "en", 
        include_explanation: bool = False
    ) -> Dict[str, Any]:
        """
        Process the user query through the agent pipeline.
        """
        start_time = time.time()
        logger.info(f"Orchestrator: Received query: {query}")
        
        # 1. Detect source language
        logger.info("Orchestrator: Routing to Multilingual NLP Agent for detection...")
        detected_lang = language_agent.detect_language(query)
        logger.info(f"Orchestrator: Detected language: {detected_lang}")
        
        # 2. Translate to English for processing if needed
        english_query = query
        if detected_lang != "en":
            logger.info("Orchestrator: Requesting translation to English...")
            english_query = await language_agent.translate_to_english(query, detected_lang)
            logger.info(f"Orchestrator: Translated query: {english_query}")
            
        # 3. Classify Intent (Routing)
        # Simple heuristic for MVP
        
        SCHEME_KEYWORDS = [
            "scheme", "yojana", "fund", "apply", "eligibility", "benefit", 
            "government", "subsidy", "loan", "pension", "scholarship",
            "rythu", "kisan", "awas", "health", "insurance", "rs", "rupees",
            "pathakam", "ammavodi", "kalyana", "shadi"
        ]
        
        AGRI_KEYWORDS = [
            "price", "rate", "cost", "mandi", "market", "crop", "sow", 
            "plant", "fertilizer", "pest", "disease", "cotton", "paddy", 
            "chilli", "turmeric", "onion", "tomato"
        ]
        
        # Check Agri first (more specific)
        is_agri_query = any(kw in english_query.lower() for kw in AGRI_KEYWORDS)
        
        if is_agri_query:
            logger.info("Orchestrator: Intent Classification -> AGRI_DOMAIN")
            from agents.agri_agent import agri_agent
            
            agri_response = agri_agent.process_query(english_query, location_context)
            
            # Helper to format steps for UI
            steps = []
            for i, step in enumerate(agri_response["reasoning_steps"], 1):
                steps.append({
                    "step_number": i,
                    "description": step
                })
                
            return {
                "answer": await llm_agent.translate_response(agri_response["answer"], target_language) if target_language != "en" else agri_response["answer"],
                "sources": [], # Agri agent doesn't use RAG sources yet
                "explanation": {
                    "reasoning_steps": steps,
                    "sources_used": [],
                    "confidence_score": agri_response["confidence_score"],
                    "location_relevance": "Used simulated market data."
                },
                "detected_language": detected_lang,
                "response_language": target_language if target_language else detected_lang
            }

        is_scheme_query = any(kw in english_query.lower() for kw in SCHEME_KEYWORDS)
        logger.info(f"Orchestrator: Intent Classification -> {'SCHEME_RAG' if is_scheme_query else 'GENERAL_CHAT'}")
        
        sources = []
        if is_scheme_query:
            # 4a. Retrieve context (Only for schemes)
            logger.info("Orchestrator: Requesting relevant documents from Knowledge Retrieval Agent...")
            sources = retrieval_agent.search(english_query, n_results=5)
        else:
            logger.info("Orchestrator: Skipping RAG for General Chat.")

        # 5. Generate Answer
        logger.info("Orchestrator: Sending context and query to XAI Reasoning Agent...")
        
        effective_query = english_query
        if location_context:
            effective_query = f"{english_query}\n\nContext: {location_context}"

        response_data = await llm_agent.generate_response(
            query=effective_query,
            retrieved_sources=sources,
            location=None, # Passed as string context for now
            language=target_language if target_language else detected_lang,
            include_cot=include_explanation, # CoT might be less relevant for "Hi", but good for professional answers
            is_general_chat=not is_scheme_query # New flag to tell LLM how to behave
        )
        
        answer = response_data["answer"]
        
        logger.info("Orchestrator: Finalizing response...")
        # Mock logging to Postgres
        await self.db.log_session({"query": query, "response": answer})
        
        final_response_lang = target_language if target_language else detected_lang
        
        return {
            "answer": answer,
            "sources": [s.source_name for s in sources],
            "detected_language": detected_lang,
            "response_language": final_response_lang,
            "explanation": {
                "steps": [s.dict() for s in response_data.get("reasoning_steps", [])],
                "confidence": response_data.get("confidence", 0.0)
            } if include_explanation else None,
            "confidence_score": response_data.get("confidence", 0.0)
        }
