from models.candidate import CandidateNode
from typing import List

def assign_blocks(nodes: List[CandidateNode]) -> List[CandidateNode]:
    """
    Assign each node to one of 8 blocks.
    
    Block 1: Role Frame (auto-generated — no nodes)
    Block 2: Zone 2 Global Constraints
    Block 3: Recent Decisions
    Block 4: Zone 1 Active Constraints
    Block 5: Session-Specific Context (FACTs + ANTI_PATTERNs + remaining DECISIONs)
    Block 6: Open Questions (empty in v0.1)
    Block 7: Stale Flags (REVIEW_REQUIRED only)
    Block 8: Session Boundaries (auto-generated — no nodes)
    """
    for node in nodes:

        # Block 7 — stale nodes first (before anything else)
        if node.status == 'REVIEW_REQUIRED':
            node.block_assignment = 7

        # Block 2 — Zone 2 Global Constraints
        elif node.zone == 2 and node.type == 'CONSTRAINT':
            node.block_assignment = 2

        # Block 4 — Zone 1 Active Constraints
        elif node.zone == 1 and node.type == 'CONSTRAINT':
            node.block_assignment = 4

        # Block 3 — Decisions
        elif node.type == 'DECISION':
            node.block_assignment = 3

        # Block 5 — FACTs + ANTI_PATTERNs
        elif node.type in ('FACT', 'ANTI_PATTERN'):
            node.block_assignment = 5

        else:
            node.block_assignment = 5

    return nodes


def get_nodes_by_block(nodes: List[CandidateNode], block: int) -> List[CandidateNode]:
    """Get all nodes assigned to a specific block."""
    return [n for n in nodes if n.block_assignment == block]


def sort_block_3(nodes: List[CandidateNode]) -> List[CandidateNode]:
    """
    Block 3 decisions sorted by distance (closest first = most recent).
    """
    block3 = get_nodes_by_block(nodes, 3)
    return sorted(block3, key=lambda n: n.distance_from_entry)