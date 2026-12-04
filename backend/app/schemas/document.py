from pydantic import BaseModel


class TextIn(BaseModel):
    text: str
    filename: str = "document.txt"


class DocumentOut(BaseModel):
    id: str
    filename: str
    text: str
    word_count: int
    char_count: int
