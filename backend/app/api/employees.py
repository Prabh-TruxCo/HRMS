import mimetypes
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.organization_access import validate_organization_module_access
from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.schemas.employee import (
    EmployeeCreateRequest,
    EmployeeListResponse,
    EmployeeResponse,
    EmployeeUpdateRequest,
)
from app.services.employee_service import EmployeeService

from app.schemas.employee_field import (
    EmployeeFieldDefinitionCreateRequest,
    EmployeeFieldDefinitionUpdateRequest,
    EmployeeFieldDefinitionResponse,
    EmployeeFieldDefinitionListResponse,
)
from app.services.employee_field_service import EmployeeFieldService

from app.schemas.employee_id_settings import (
    EmployeeIdSettingsUpdate,
    EmployeeIdSettingsResponse,
)
from app.services.employee_id_settings_service import (
    EmployeeIdSettingsService,
)

from fastapi import File, UploadFile
from fastapi.responses import FileResponse

from app.services.employee_file_service import ATTACHMENT_MODELS, EmployeeFileService

router = APIRouter(
    prefix="/companies/{company_id}/employees",
    tags=["Employees"],
)


def _validate_access(
    db: Session,
    company_id: int,
    current_user,
) -> None:
    validate_organization_module_access(
        db=db,
        company_id=company_id,
        current_user=current_user,
        module="employees_enabled",
    )


@router.get("", response_model=EmployeeListResponse)
def list_employees(
    company_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    department_id: int | None = Query(None, ge=1),
    branch_id: int | None = Query(None, ge=1),
    team_id: int | None = Query(None, ge=1),
    employment_status: str | None = Query(None),
    is_active: bool | None = Query(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeService.list_employees(
        db=db,
        company_id=company_id,
        page=page,
        page_size=page_size,
        search=search,
        department_id=department_id,
        branch_id=branch_id,
        team_id=team_id,
        employment_status=employment_status,
        is_active=is_active,
    )


@router.get(
    "/field-definitions",
    response_model=EmployeeFieldDefinitionListResponse,
)
def list_employee_field_definitions(
    company_id: int,
    include_inactive: bool = Query(True),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeFieldService.list_fields(
        db=db,
        company_id=company_id,
        include_inactive=include_inactive,
    )


@router.get(
    "/id-settings",
    response_model=EmployeeIdSettingsResponse,
)
def get_employee_id_settings(
    company_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeIdSettingsService.get_settings(
        db=db,
        company_id=company_id,
    )


@router.put(
    "/id-settings",
    response_model=EmployeeIdSettingsResponse,
)
def update_employee_id_settings(
    company_id: int,
    payload: EmployeeIdSettingsUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeIdSettingsService.update_settings(
        db=db,
        company_id=company_id,
        payload=payload,
    )


@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    company_id: int,
    employee_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeService.get_employee(
        db=db,
        company_id=company_id,
        employee_id=employee_id,
    )


@router.post(
    "",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_employee(
    company_id: int,
    payload: EmployeeCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeService.create_employee(
        db=db,
        company_id=company_id,
        data=payload.model_dump(exclude_unset=True),
        current_user=current_user,
    )


@router.put("/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    company_id: int,
    employee_id: int,
    payload: EmployeeUpdateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeService.update_employee(
        db=db,
        company_id=company_id,
        employee_id=employee_id,
        data=payload.model_dump(exclude_unset=True),
        current_user=current_user,
    )


@router.post(
    "/field-definitions",
    response_model=EmployeeFieldDefinitionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_employee_field_definition(
    company_id: int,
    payload: EmployeeFieldDefinitionCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeFieldService.create_field(
        db=db,
        company_id=company_id,
        data=payload.model_dump(),
        current_user=current_user,
    )


@router.patch(
    "/field-definitions/{field_id}",
    response_model=EmployeeFieldDefinitionResponse,
)
def update_employee_field_definition(
    company_id: int,
    field_id: int,
    payload: EmployeeFieldDefinitionUpdateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return EmployeeFieldService.update_field(
        db=db,
        company_id=company_id,
        field_id=field_id,
        data=payload.model_dump(exclude_unset=True),
        current_user=current_user,
    )


@router.post("/{employee_id}/profile-photo")
async def upload_employee_profile_photo(
    company_id: int,
    employee_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return await EmployeeFileService.upload_profile_photo(
        db=db,
        company_id=company_id,
        employee_id=employee_id,
        file=file,
    )


@router.post("/{employee_id}/files/{attachment_type}/{record_id}")
async def upload_employee_attachment(
    company_id: int,
    employee_id: int,
    attachment_type: str,
    record_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    return await EmployeeFileService.upload_attachment(
        db=db,
        company_id=company_id,
        employee_id=employee_id,
        attachment_type=attachment_type,
        record_id=record_id,
        file=file,
    )


@router.get("/{employee_id}/files/{attachment_type}/{record_id}")
def download_employee_attachment(
    company_id: int,
    employee_id: int,
    attachment_type: str,
    record_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    model = ATTACHMENT_MODELS.get(attachment_type)

    if model is None:
        raise HTTPException(status_code=404, detail="File not found.")

    record = db.scalar(
        select(model).where(
            model.id == record_id,
            model.company_id == company_id,
            model.employee_id == employee_id,
        )
    )

    if record is None or not record.file_path:
        raise HTTPException(status_code=404, detail="File not found.")

    file_path = EmployeeFileService.get_private_file(record.file_path)

    return FileResponse(
        path=file_path,
        filename=record.file_name or file_path.name,
        media_type=record.file_mime_type or "application/octet-stream",
        content_disposition_type="inline",
        headers={"X-Content-Type-Options": "nosniff"},
    )


@router.get("/{employee_id}/profile-photo")
def download_employee_profile_photo(
    company_id: int,
    employee_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _validate_access(db, company_id, current_user)

    employee = EmployeeService._get_employee(
        db,
        company_id,
        employee_id,
    )

    if not employee.profile_photo_path:
        raise HTTPException(status_code=404, detail="Profile photo not found.")

    file_path = EmployeeFileService.get_private_file(employee.profile_photo_path)

    return FileResponse(
        path=file_path,
        media_type=mimetypes.guess_type(file_path.name)[0]
        or "application/octet-stream",
        filename=employee.profile_photo_name or file_path.name,
        headers={"X-Content-Type-Options": "nosniff"},
    )
