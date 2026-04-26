from __future__ import annotations

import re
from typing import Any

from duckduckgo_search import DDGS
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)


# Limites centrais para facilitar manutenção.
MAX_RESULTS = 5
MAX_SNIPPET_LENGTH = 280
MAX_COMBINED_LENGTH = 2200
MAX_SUMMARY_LENGTH = 500


def clean_text(text: str) -> str:
    """Normaliza texto removendo caracteres problemáticos e excesso de espaço."""
    if not text:
        return ""

    # Mantém letras, números, pontuação básica e acentuação comum.
    text = re.sub(r"[^\w\s.,;:!?()\-áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]", " ", text, flags=re.UNICODE)
    text = re.sub(r"\s+", " ", text).strip()

    if len(text) > MAX_SNIPPET_LENGTH:
        text = text[:MAX_SNIPPET_LENGTH].rstrip() + "..."
    return text


def search_duckduckgo(query: str) -> list[dict[str, str]]:
    """Executa busca no DuckDuckGo e retorna até MAX_RESULTS itens."""
    results: list[dict[str, str]] = []

    try:
        with DDGS() as ddgs:
            search_items = ddgs.text(query, max_results=MAX_RESULTS)
            for item in search_items:
                title = clean_text(str(item.get("title", "")))
                snippet = clean_text(str(item.get("body", "")))
                link = str(item.get("href", "")).strip()

                if not title and not snippet:
                    continue

                results.append(
                    {
                        "title": title or "Sem título",
                        "snippet": snippet,
                        "link": link,
                    }
                )

                if len(results) >= MAX_RESULTS:
                    break

    except Exception:
        # Erro tratado no endpoint para manter resposta amigável.
        return []

    return results


def generate_summary(results: list[dict[str, str]]) -> str:
    """Gera resumo simples usando snippets únicos e texto limpo."""
    if not results:
        return "Não encontrei resultados suficientes para gerar um resumo."

    seen: set[str] = set()
    parts: list[str] = []

    for result in results:
        snippet = clean_text(result.get("snippet", ""))
        if not snippet:
            continue

        key = snippet.lower()
        if key in seen:
            continue

        seen.add(key)
        parts.append(snippet)

    if not parts:
        return "Os resultados foram encontrados, mas sem descrições úteis para resumir."

    combined = " ".join(parts)
    if len(combined) > MAX_COMBINED_LENGTH:
        combined = combined[:MAX_COMBINED_LENGTH].rstrip() + "..."

    # "Concatenação inteligente" simples: quebra por sentenças curtas e combina até o limite.
    sentences = re.split(r"(?<=[.!?])\s+", combined)
    summary_chunks: list[str] = []
    total_length = 0

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        projected_length = total_length + len(sentence) + (1 if summary_chunks else 0)
        if projected_length > MAX_SUMMARY_LENGTH:
            break

        summary_chunks.append(sentence)
        total_length = projected_length

    summary = " ".join(summary_chunks).strip()
    if not summary:
        summary = combined[:MAX_SUMMARY_LENGTH].rstrip()

    if len(summary) >= MAX_SUMMARY_LENGTH and not summary.endswith("..."):
        summary = summary[: MAX_SUMMARY_LENGTH - 3].rstrip() + "..."

    return summary


@app.get("/")
def home() -> str:
    """Renderiza a interface principal."""
    return render_template("index.html")


@app.post("/search")
def search() -> tuple[Any, int] | Any:
    """Recebe pergunta e responde com resumo + fontes."""
    try:
        payload = request.get_json(silent=True) or {}
        query = clean_text(str(payload.get("query", "")))

        if not query:
            return jsonify({"error": "Digite uma pergunta válida para pesquisar."}), 400

        results = search_duckduckgo(query)
        if not results:
            return (
                jsonify(
                    {
                        "query": query,
                        "summary": "Não encontramos resultados para essa pergunta. Tente reformular o texto.",
                        "results": [],
                    }
                ),
                200,
            )

        summary = generate_summary(results)
        response_results = [
            {"title": item.get("title", "Sem título"), "link": item.get("link", "")}
            for item in results
            if item.get("link")
        ]

        return jsonify({"query": query, "summary": summary, "results": response_results})

    except Exception:
        return (
            jsonify(
                {
                    "error": "Ocorreu um erro ao processar sua solicitação. Tente novamente em instantes."
                }
            ),
            500,
        )


if __name__ == "__main__":
    app.run(debug=True)
