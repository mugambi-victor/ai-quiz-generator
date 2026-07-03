import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas import DocumentMeta
from app.services.parser import parse_document
from app import store

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("", response_model=DocumentMeta)
async def upload_document(file: UploadFile = File(...)) -> DocumentMeta:
    filename = file.filename or "document"
    doc_id = str(uuid.uuid4())
    doc_dir = store.doc_dir(doc_id)
    doc_dir.mkdir(parents=True, exist_ok=True)
    dest = doc_dir / filename

    content = await file.read()
    dest.write_bytes(content)

    try:
        parsed = parse_document(dest, filename)
    except ValueError as e:
        shutil.rmtree(doc_dir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(e)) from e

    store.save_parsed(doc_id, parsed)
    meta = DocumentMeta(
        id=doc_id,
        filename=filename,
        chapters=parsed.to_meta_chapters(),
    )
    store.set_document_meta(doc_id, meta)
    return meta


@router.get("/{document_id}", response_model=DocumentMeta)
def get_document(document_id: str) -> DocumentMeta:
    meta = store.get_document_meta(document_id)
    if not meta:
        parsed = store.load_parsed(document_id)
        if not parsed:
            raise HTTPException(status_code=404, detail="Document not found")
        meta = DocumentMeta(
            id=document_id,
            filename=parsed.filename,
            chapters=parsed.to_meta_chapters(),
        )
        store.set_document_meta(document_id, meta)
    return meta
