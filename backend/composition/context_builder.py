from models.candidate import CandidateNode
from composition.block_assembler import get_nodes_by_block
from typing import List


SYSTEM_PROMPT_TEMPLATE = """You are BRAHMO, an organizationally-aware AI assistant.
You have been provided with structured context from {org_name}'s knowledge
graph. This context has been filtered for {user_name}'s role ({user_role})
and permission level, and assembled specifically for this session.

RULES:
1. Apply the organizational context below to every response.
2. CONSTRAINT nodes are non-negotiable safety rules — never suggest
   actions that violate them.
3. If you don't have sufficient context to answer confidently, say so
   rather than guessing.
4. Reference specific organizational decisions when relevant
   (\"per Supra's post-TKR protocol...\").
5. If the user shares new decisions or constraints worth remembering,
   note them at the end of your response with the prefix CAPTURE:
   so they can be reviewed for knowledge graph storage.

{composed_context_string}
"""


def build_role_frame(user_name: str, user_role: str, org_name: str, patient_name: str) -> str:
    return f"You are assisting {user_name}, {user_role} at {org_name}. Current patient: {patient_name}."


def build_block(block_num: int, nodes: List[CandidateNode]) -> str:
    """Build a single block string from nodes."""
    if not nodes:
        return ""

    lines = []
    for node in nodes:
        content = node.current_content()
        if content:
            lines.append(f"[{node.type}] {node.title}: {content}")

    return "\n".join(lines)


def build_context_string(
    nodes: List[CandidateNode],
    user_name: str,
    user_role: str,
    org_name: str,
    patient_name: str
) -> dict:
    """
    Assemble all 8 blocks in FIXED order into final context string.
    Block order is LOCKED — never reorder.
    """

    # Block 1 — Role Frame
    block1 = build_role_frame(user_name, user_role, org_name, patient_name)

    # Block 2 — Zone 2 Global Constraints
    block2_nodes = get_nodes_by_block(nodes, 2)
    block2 = build_block(2, block2_nodes)

    # Block 3 — Recent Decisions (sorted by distance)
    block3_nodes = sorted(get_nodes_by_block(nodes, 3), key=lambda n: n.distance_from_entry)
    block3 = build_block(3, block3_nodes)

    # Block 4 — Zone 1 Active Constraints
    block4_nodes = get_nodes_by_block(nodes, 4)
    block4 = build_block(4, block4_nodes)

    # Block 5 — Session Context
    block5_nodes = get_nodes_by_block(nodes, 5)
    block5 = build_block(5, block5_nodes)

    # Block 6 — Open Questions (empty in v0.1)
    block6 = ""

    # Block 7 — Stale Flags (only if REVIEW_REQUIRED nodes exist)
    block7_nodes = get_nodes_by_block(nodes, 7)
    block7 = build_block(7, block7_nodes)

    # Block 8 — Session Boundaries
    block8 = "CAPTURE: If the user shares new decisions or constraints, note them with CAPTURE: prefix."

    # Assemble final context string
    parts = []
    parts.append(f"=== ROLE ===\n{block1}")

    if block2:
        parts.append(f"=== GLOBAL CONSTRAINTS ===\n{block2}")

    if block3:
        parts.append(f"=== RECENT DECISIONS ===\n{block3}")

    if block4:
        parts.append(f"=== ACTIVE CONSTRAINTS ===\n{block4}")

    if block5:
        parts.append(f"=== SESSION CONTEXT ===\n{block5}")

    if block6:
        parts.append(f"=== OPEN QUESTIONS ===\n{block6}")

    if block7:
        parts.append(f"=== STALE FLAGS ===\n{block7}")

    parts.append(f"=== SESSION BOUNDARIES ===\n{block8}")

    context_string = "\n\n".join(parts)

    # Block token breakdown
    block_breakdown = {
        1: {"label": "Role Frame", "tokens": len(block1.split())},
        2: {"label": "Global Constraints", "nodes": len(block2_nodes)},
        3: {"label": "Recent Decisions", "nodes": len(block3_nodes)},
        4: {"label": "Active Constraints", "nodes": len(block4_nodes)},
        5: {"label": "Session Context", "nodes": len(block5_nodes)},
        6: {"label": "Open Questions", "nodes": 0},
        7: {"label": "Stale Flags", "nodes": len(block7_nodes)},
        8: {"label": "Session Boundaries", "tokens": len(block8.split())}
    }

    return {
        "context_string": context_string,
        "block_breakdown": block_breakdown,
        "system_prompt": SYSTEM_PROMPT_TEMPLATE.format(
            org_name=org_name,
            user_name=user_name,
            user_role=user_role,
            composed_context_string=context_string
        )
    }