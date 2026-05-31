from models.candidate import CandidateNode
from composition.compressor import compress_one_level
from composition.token_counter import count_tokens
from typing import List


def calculate_total_tokens(
    nodes: List[CandidateNode],
    system_prompt_tokens: int,
    user_reserve: int = 200
) -> int:
    """
    Count ALL THREE sources:
    1. System prompt tokens
    2. Context tokens (sum of all node current tokens)
    3. User message reserve
    """
    context_tokens = sum(n.current_tokens() for n in nodes if n.compression_level != 'OMIT')
    return system_prompt_tokens + context_tokens + user_reserve


def fit_to_budget(
    nodes: List[CandidateNode],
    system_prompt_tokens: int,
    token_budget: int = 4000,
    user_reserve: int = 200
) -> dict:
    """
    Iterative compression loop.
    
    WHILE total > TOKEN_BUDGET:
        - Find lowest injection_weight non-CONSTRAINT node
        - Compress it one level down
        - Recalculate total
    
    CONSTRAINT nodes are NEVER compressed.
    """
    compression_log = []
    passes = 0

    total = calculate_total_tokens(nodes, system_prompt_tokens, user_reserve)

    while total > token_budget:
        passes += 1

        # Get all non-CONSTRAINT nodes that are not yet OMIT
        compressible = [
            n for n in nodes
            if n.type != 'CONSTRAINT'
            and n.compression_level != 'OMIT'
        ]

        # No more nodes to compress — flag error
        if not compressible:
            compression_log.append({
                "pass": passes,
                "action": "ERROR",
                "message": "All non-CONSTRAINT nodes omitted. Still over budget. Cannot compress CONSTRAINTs.",
                "total_after": total
            })
            break

        # Find node with LOWEST injection_weight
        target = min(compressible, key=lambda n: n.injection_weight)
        old_level = target.compression_level
        old_tokens = target.current_tokens()

        # Compress it one level
        compress_one_level(target)

        new_tokens = target.current_tokens()
        total = calculate_total_tokens(nodes, system_prompt_tokens, user_reserve)

        compression_log.append({
            "pass": passes,
            "node_id": target.id,
            "node_title": target.title,
            "node_type": target.type,
            "injection_weight": target.injection_weight,
            "from_level": old_level,
            "to_level": target.compression_level,
            "tokens_saved": old_tokens - new_tokens,
            "total_after": total
        })

    # Final summary
    context_tokens = sum(n.current_tokens() for n in nodes if n.compression_level != 'OMIT')
    nodes_included = len([n for n in nodes if n.compression_level != 'OMIT'])
    nodes_omitted = len([n for n in nodes if n.compression_level == 'OMIT'])
    constraints_protected = len([n for n in nodes if n.type == 'CONSTRAINT'])

    return {
        "compression_log": compression_log,
        "compression_passes": passes,
        "total_tokens": total,
        "context_tokens": context_tokens,
        "system_prompt_tokens": system_prompt_tokens,
        "user_reserve_tokens": user_reserve,
        "token_budget": token_budget,
        "under_budget": total <= token_budget,
        "nodes_included": nodes_included,
        "nodes_omitted": nodes_omitted,
        "constraints_protected": constraints_protected
    }