from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.employee import Employee
from app.core.encryption import decrypt_sensitive_value

db = SessionLocal()

try:
    employee = db.scalar(
        select(Employee).where(
            Employee.id == 25,
            Employee.company_id == 6,
        )
    )

    if not employee:
        print("Employee not found.")
    else:
        fields = [
            "pan_number",
            "aadhaar_number",
            "passport_number",
            "driving_license_number",
            "work_permit_number",
            "national_id",
        ]

        for field in fields:
            encrypted_value = getattr(employee, field)

            if encrypted_value:
                decrypted_value = decrypt_sensitive_value(encrypted_value)
                print(f"{field}: saved and decryption successful")
            else:
                print(f"{field}: empty")

finally:
    db.close()
