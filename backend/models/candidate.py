from pydantic import BaseModel
from typing import Optional

class CandidateNode(BaseModel):
    id: str
    org_id: str
    type: str  # CONSTRAINT, DECISION, ANTI_PATTERN, FACT
    title: str
    content_full: str
    content_compressed: str
    content_constraint_only: str
    importance: float
    retrieval_weight: float
    injection_weight: float
    distance_from_entry: int
    zone: int
    department: Optional[str] = None
    status: str = 'ACTIVE'
    tokens_full: int
    tokens_compressed: int
    tokens_constraint_only: int
    patient_id: Optional[str] = None

    # Computed during composition — not in DB
    compression_level: str = 'FULL'  # FULL, COMPRESSED, CONSTRAINT_ONLY, OMIT
    block_assignment: Optional[int] = None

    def current_tokens(self) -> int:
        if self.compression_level == 'FULL':
            return self.tokens_full
        elif self.compression_level == 'COMPRESSED':
            return self.tokens_compressed
        elif self.compression_level == 'CONSTRAINT_ONLY':
            return self.tokens_constraint_only
        else:  # OMIT
            return 0

    def current_content(self) -> str:
        if self.compression_level == 'FULL':
            return self.content_full
        elif self.compression_level == 'COMPRESSED':
            return self.content_compressed
        elif self.compression_level == 'CONSTRAINT_ONLY':
            return self.content_constraint_only
        else:
            return ''
