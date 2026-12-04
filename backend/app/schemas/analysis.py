from pydantic import BaseModel


class Entity(BaseModel):
    type: str  # date, montant, personne, organisation, lieu, ...
    value: str


class Section(BaseModel):
    title: str
    summary: str


class DocumentAnalysis(BaseModel):
    doc_type: str
    language: str
    title: str
    main_topic: str
    tone: str = ""
    sections: list[Section] = []
    entities: list[Entity] = []
    quality_notes: list[str] = []


class StructuredSummary(BaseModel):
    title: str
    executive_summary: str
    key_points: list[str] = []
    sections: list[Section] = []
    key_data: list[Entity] = []
    action_items: list[str] = []
    open_questions: list[str] = []


class StructuredDocument(BaseModel):
    markdown: str
    missing_fields: list[str] = []


class ResearchAnswer(BaseModel):
    answer: str
    sources: list[str] = []
