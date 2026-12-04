import os
import pdfplumber
from docx import Document
import spacy
from spacy.matcher import PhraseMatcher

# Load NLP model
nlp = spacy.load("en_core_web_sm")

# Skills list
skills = [
    "python",
    "php",
    "java",
    "javascript",
    "angular",
    "react",
    "nodejs",
    "mysql",
    "docker",
    "fastapi",
    "laravel",
    "django",
    "mongodb",
    "aws"
]

# Phrase matcher
matcher = PhraseMatcher(nlp.vocab)

patterns = [nlp.make_doc(skill) for skill in skills]

matcher.add("SKILLS", patterns)


# --------------------------------
# Extract text from resume
# --------------------------------
def extract_text(file_path):

    ext = os.path.splitext(file_path)[1].lower()

    text = ""

    # PDF
    if ext == ".pdf":

        with pdfplumber.open(file_path) as pdf:

            for page in pdf.pages:

                page_text = page.extract_text()

                if page_text:
                    text += page_text + "\n"

    # DOCX
    elif ext == ".docx":

        doc = Document(file_path)

        for para in doc.paragraphs:

            text += para.text + "\n"

    return text


# --------------------------------
# Extract skills using NLP
# --------------------------------
def extract_skills(text):

    doc = nlp(text.lower())

    matches = matcher(doc)

    found_skills = set()

    for match_id, start, end in matches:

        skill = doc[start:end].text

        found_skills.add(skill)

    return list(found_skills)
def extract_key_points(text, limit=5):

    doc = nlp(text)

    points = []

    for sent in doc.sents:

        sentence = sent.text.strip()

        # Ignore very short lines
        if len(sentence.split()) < 5:
            continue

        points.append(sentence)

    return points[:limit]