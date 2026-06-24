"""
Duplicate Detection Module
Uses TF-IDF vectorization + cosine similarity to find duplicate tasks.
"""

from typing import List, Dict, Optional
import re
import math
from collections import Counter


def tokenize(text: str) -> List[str]:
    """Simple tokenizer — lowercase, split, remove stopwords."""
    stopwords = {
        "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
        "have", "has", "had", "do", "does", "did", "will", "would", "could",
        "should", "may", "might", "shall", "can", "need", "dare", "ought",
        "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
        "as", "into", "through", "during", "before", "after", "above", "below",
        "between", "out", "off", "over", "under", "again", "further", "then",
        "once", "and", "but", "or", "nor", "not", "so", "yet", "both",
        "each", "few", "more", "most", "other", "some", "such", "no",
        "only", "own", "same", "than", "too", "very", "just", "because",
        "it", "its", "this", "that", "these", "those", "i", "me", "my",
        "we", "our", "you", "your", "he", "him", "his", "she", "her",
        "they", "them", "their", "what", "which", "who", "whom",
    }
    
    text = re.sub(r'[^\w\s]', ' ', text.lower())
    tokens = text.split()
    return [t for t in tokens if t not in stopwords and len(t) > 1]


def compute_tf(tokens: List[str]) -> Dict[str, float]:
    """Compute term frequency."""
    count = Counter(tokens)
    total = len(tokens) if tokens else 1
    return {word: freq / total for word, freq in count.items()}


def compute_idf(documents: List[List[str]]) -> Dict[str, float]:
    """Compute inverse document frequency."""
    n_docs = len(documents)
    df = Counter()
    
    for doc in documents:
        unique_tokens = set(doc)
        for token in unique_tokens:
            df[token] += 1
    
    idf = {}
    for word, freq in df.items():
        idf[word] = math.log((n_docs + 1) / (freq + 1)) + 1
    
    return idf


def compute_tfidf_vector(tokens: List[str], idf: Dict[str, float]) -> Dict[str, float]:
    """Compute TF-IDF vector for a document."""
    tf = compute_tf(tokens)
    return {word: tf_val * idf.get(word, 0) for word, tf_val in tf.items()}


def cosine_similarity(vec_a: Dict[str, float], vec_b: Dict[str, float]) -> float:
    """Compute cosine similarity between two sparse vectors."""
    all_keys = set(vec_a.keys()) | set(vec_b.keys())
    
    dot_product = sum(vec_a.get(k, 0) * vec_b.get(k, 0) for k in all_keys)
    mag_a = math.sqrt(sum(v ** 2 for v in vec_a.values())) if vec_a else 0
    mag_b = math.sqrt(sum(v ** 2 for v in vec_b.values())) if vec_b else 0
    
    if mag_a == 0 or mag_b == 0:
        return 0.0
    
    return round(dot_product / (mag_a * mag_b), 4)


def detect_duplicates(tasks: List[Dict]) -> dict:
    """
    Detect duplicate tasks using TF-IDF + Cosine Similarity.
    
    Args:
        tasks: List of dicts with 'id', 'title', 'description' keys
    
    Returns:
        Dict with 'duplicates' list of pairs and 'count'
    """
    if len(tasks) < 2:
        return {"duplicates": [], "count": 0}
    
    # Tokenize all documents
    documents = []
    for task in tasks:
        text = task["title"] + " " + (task.get("description") or "")
        documents.append(tokenize(text))
    
    # Compute IDF
    idf = compute_idf(documents)
    
    # Compute TF-IDF vectors
    vectors = [compute_tfidf_vector(doc, idf) for doc in documents]
    
    # Find duplicate pairs (similarity > threshold)
    threshold = 0.6
    duplicates = []
    
    for i in range(len(tasks)):
        for j in range(i + 1, len(tasks)):
            similarity = cosine_similarity(vectors[i], vectors[j])
            if similarity >= threshold:
                duplicates.append({
                    "task_a": {"id": tasks[i]["id"], "title": tasks[i]["title"]},
                    "task_b": {"id": tasks[j]["id"], "title": tasks[j]["title"]},
                    "similarity": similarity,
                    "is_likely_duplicate": similarity >= 0.8,
                })
    
    # Sort by similarity descending
    duplicates.sort(key=lambda x: x["similarity"], reverse=True)
    
    return {
        "duplicates": duplicates,
        "count": len(duplicates),
        "threshold": threshold,
    }
