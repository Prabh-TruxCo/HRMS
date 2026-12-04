from logging.config import fileConfig

from sqlalchemy import create_engine, engine_from_config
from sqlalchemy import pool

from alembic import context
from app.core.config import settings
from app.db.base import Base
from app.models.user import User
from app.models.account import Account
from app.models.audit_log import AuditLog
from app.models.company import Company
from app.models.company_membership import CompanyMembership
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.membership_role import MembershipRole
from app.models.role_permission_scope_assignment import (
    RolePermissionScopeAssignment,
)
from app.models.organization_configuration import OrganizationConfiguration
from app.models.workforce_configuration import WorkforceConfiguration
from app.models.employment_type import EmploymentType
from app.models.branch import Branch
from app.models.department import Department
from app.models.team import Team
from app.models.designation import Designation
from app.models.client import Client
from app.models.industry import Industry
from app.models.company_industry import CompanyIndustry
from app.models.site import Site
from app.models.post import Post
from app.models.office_location import OfficeLocation
from app.models.shift import Shift
from app.models.employee import (
    Employee,
    EmployeeIdSequence,
    EmployeeFieldDefinition,
    EmployeeFieldValue,
    EmployeeAddress,
    EmployeeEmergencyContact,
    EmployeeQualification,
    EmployeeExperience,
    EmployeeCertification,
    EmployeeDocument,
)
from app.models.employee_shift_roster import EmployeeShiftRoster
from app.models.employee_shift_roster_day import EmployeeShiftRosterDay
from app.models.employee_shift_assignment import EmployeeShiftAssignment

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
# from myapp import mymodel
# target_metadata = mymodel.Base.metadata
target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = settings.database_url
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    connectable = create_engine(
        settings.database_url,
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
