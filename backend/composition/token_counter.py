def count_tokens(text: str) -> int:
    """Approximate token count — 1 token ≈ 4 characters."""
    return len(text) // 4

def count_three_sources(
    system_prompt: str,
    context_string: str,
    user_message_estimate: int = 200
) -> dict:
    system_tokens = count_tokens(system_prompt)
    context_tokens = count_tokens(context_string)
    total = system_tokens + context_tokens + user_message_estimate

    return {
        "system_prompt_tokens": system_tokens,
        "context_tokens": context_tokens,
        "user_message_tokens": user_message_estimate,
        "total": total,
        "budget": 4000,
        "remaining": 4000 - total,
        "over_budget": total > 4000
    }