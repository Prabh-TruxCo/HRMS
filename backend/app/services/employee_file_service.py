from pathlib import Path
from uuid import uuid4
import mimetypes

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.employee import (
    Employee,
    EmployeeQualification,
    EmployeeCertification,
    EmployeeDocument,
)


BASE_UPLOAD_DIR = Path("uploads/employees").resolve()

MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg": {".jpg", ".jpeg"},
    "image/png": {".png"},
    "application/pdf": {".pdf"},
}

ATTACHMENT_MODELS = {
    "qualification": EmployeeQualification,
    "certification": EmployeeCertification,
    "document": EmployeeDocument,
}


class EmployeeFileService:

    @staticmethod
    async def _read_validated_file(
        file: UploadFile,
        allowed_mime_types: set[str],
    ) -> tuple[bytes, str, str]:

        original_name = Path(file.filename or "upload").name

        if not original_name:
            raise HTTPException(
                status_code=422,
                detail="Invalid file name.",
            )

        extension = Path(original_name).suffix.lower()

        if not extension:
            raise HTTPException(
                status_code=422,
                detail="File extension is required.",
            )

        content = await file.read(MAX_FILE_SIZE + 1)

        if not content:
            raise HTTPException(
                status_code=422,
                detail="The uploaded file is empty.",
            )

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Maximum file size is 5 MB.",
            )

        # Do not trust the browser-provided content type.
        detected_mime = mimetypes.guess_type(original_name)[0]

        if detected_mime not in allowed_mime_types:
            raise HTTPException(
                status_code=422,
                detail="Unsupported file type.",
            )

        allowed_extensions = ALLOWED_TYPES.get(detected_mime, set())

        if extension not in allowed_extensions:
            raise HTTPException(
                status_code=422,
                detail="File extension does not match the file type.",
            )

        return content, original_name, detected_mime

    @staticmethod
    def _save_private_file(
        company_id: int,
        employee_id: int,
        category: str,
        original_name: str,
        content: bytes,
    ) -> str:

        directory = (
            BASE_UPLOAD_DIR
            / str(company_id)
            / str(employee_id)
            / category
        )

        directory.mkdir(parents=True, exist_ok=True)

        extension = Path(original_name).suffix.lower()
        filename = f"{uuid4().hex}{extension}"

        file_path = directory / filename
        file_path.write_bytes(content)

        return file_path.relative_to(BASE_UPLOAD_DIR).as_posix()

    @staticmethod
    def get_private_file(relative_path: str) -> Path:

        file_path = (BASE_UPLOAD_DIR / relative_path).resolve()

        if not file_path.is_relative_to(BASE_UPLOAD_DIR):
            raise HTTPException(
                status_code=403,
                detail="Invalid file path.",
            )

        if not file_path.is_file():
            raise HTTPException(
                status_code=404,
                detail="File not found.",
            )

        return file_path

    @staticmethod
    async def upload_profile_photo(
        db: Session,
        company_id: int,
        employee_id: int,
        file: UploadFile,
    ) -> dict:

        employee = db.scalar(
            select(Employee).where(
                Employee.id == employee_id,
                Employee.company_id == company_id,
            )
        )

        if employee is None:
            raise HTTPException(status_code=404, detail="Employee not found.")

        content, original_name, mime_type = (
            await EmployeeFileService._read_validated_file(
                file,
                {"image/jpeg", "image/png"},
            )
        )

        relative_path = EmployeeFileService._save_private_file(
            company_id,
            employee_id,
            "profile",
            original_name,
            content,
        )

        old_path = employee.profile_photo_path

        try:
            employee.profile_photo_path = relative_path
            employee.profile_photo_name = original_name

            db.commit()
            db.refresh(employee)

        except Exception:
            db.rollback()
            EmployeeFileService.get_private_file(relative_path).unlink(
                missing_ok=True
            )
            raise

        # Remove the previous file only after the new path is committed.
        if old_path and old_path != relative_path:
            try:
                EmployeeFileService.get_private_file(old_path).unlink(
                    missing_ok=True
                )
            except HTTPException:
                pass

        return {
            "file_name": employee.profile_photo_name,
            "file_url": (
                f"/companies/{company_id}/employees/"
                f"{employee_id}/profile-photo"
            ),
        }

    @staticmethod
    async def upload_attachment(
        db: Session,
        company_id: int,
        employee_id: int,
        attachment_type: str,
        record_id: int,
        file: UploadFile,
    ) -> dict:

        model = ATTACHMENT_MODELS.get(attachment_type)

        if model is None:
            raise HTTPException(
                status_code=422,
                detail="Unsupported attachment type.",
            )

        record = db.scalar(
            select(model).where(
                model.id == record_id,
                model.employee_id == employee_id,
                model.company_id == company_id,
            )
        )

        if record is None:
            raise HTTPException(
                status_code=404,
                detail="Employee attachment record not found.",
            )

        content, original_name, mime_type = (
            await EmployeeFileService._read_validated_file(
                file,
                {"application/pdf", "image/jpeg", "image/png"},
            )
        )

        relative_path = EmployeeFileService._save_private_file(
            company_id,
            employee_id,
            attachment_type,
            original_name,
            content,
        )

        old_path = record.file_path

        try:
            record.file_path = relative_path
            record.file_name = original_name
            record.file_mime_type = mime_type
            record.file_size = len(content)

            db.commit()
            db.refresh(record)

        except Exception:
            db.rollback()
            EmployeeFileService.get_private_file(relative_path).unlink(
                missing_ok=True
            )
            raise

        if old_path and old_path != relative_path:
            try:
                EmployeeFileService.get_private_file(old_path).unlink(
                    missing_ok=True
                )
            except HTTPException:
                pass

        return {
            "id": record.id,
            "file_name": record.file_name,
            "file_size": record.file_size,
            "file_mime_type": record.file_mime_type,
            "file_url": (
                f"/companies/{company_id}/employees/"
                f"{employee_id}/files/{attachment_type}/{record.id}"
            ),
        }