from models.candidate import CandidateNode
from typing import List


def assign_initial_compression(nodes: List[CandidateNode]) -> List[CandidateNode]:
    """
    Assign initial compression level based on distance from entry point.
    
    Distance 0-1: FULL
    Distance 2:   COMPRESSED
    Distance 3+:  CONSTRAINT_ONLY
    
    EXCEPTION: CONSTRAINT type nodes = ALWAYS FULL regardless of distance.
    """
    for node in nodes:
        # CONSTRAINT nodes are ALWAYS FULL — no exceptions
        if node.type == 'CONSTRAINT':
            node.compression_level = 'FULL'

        # Distance 0-1 → FULL
        elif node.distance_from_entry <= 1:
            node.compression_level = 'FULL'

        # Distance 2 → COMPRESSED
        elif node.distance_from_entry == 2:
            node.compression_level = 'COMPRESSED'

        # Distance 3+ → CONSTRAINT_ONLY
        else:
            node.compression_level = 'CONSTRAINT_ONLY'

    return nodes


def compress_one_level(node: CandidateNode) -> CandidateNode:
    """
    Compress a node one level down.
    FULL → COMPRESSED → CONSTRAINT_ONLY → OMIT
    
    NEVER compress a CONSTRAINT node.
    """
    if node.type == 'CONSTRAINT':
        # Never touch CONSTRAINT nodes
        return node

    if node.compression_level == 'FULL':
        node.compression_level = 'COMPRESSED'

    elif node.compression_level == 'COMPRESSED':
        node.compression_level = 'CONSTRAINT_ONLY'

    elif node.compression_level == 'CONSTRAINT_ONLY':
        node.compression_level = 'OMIT'

    return node