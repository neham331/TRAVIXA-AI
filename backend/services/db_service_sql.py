from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy.future import select
from models.db_models import Base, SchemeModel
import logging
import os

logger = logging.getLogger(__name__)

class SQLDatabaseService:
    def __init__(self, db_url: str = "sqlite+aiosqlite:///./schemes.db"):
        self.engine = create_async_engine(db_url, echo=False)
        self.SessionLocal = sessionmaker(self.engine, expire_on_commit=False, class_=AsyncSession)
        logger.info(f"SQL Database Service initialized with {db_url}")

    async def init_db(self):
        """Create tables if they don't exist."""
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            logger.info("Database tables created/verified.")

    async def get_db(self):
        async with self.SessionLocal() as session:
            yield session

    async def insert_scheme(self, scheme_data: dict):
        """Insert a scheme into the database."""
        async with self.SessionLocal() as session:
            try:
                # Check directly with select
                stmt = select(SchemeModel).where(SchemeModel.id == scheme_data["id"])
                result = await session.execute(stmt)
                existing = result.scalar_one_or_none()
                
                if existing:
                    # Update (simplified for now, just logging)
                    logger.info(f"Scheme {scheme_data['id']} already exists. Skipping.")
                    return

                new_scheme = SchemeModel(
                    id=scheme_data["id"],
                    scheme_name=scheme_data["scheme_name"],
                    description=scheme_data["description"],
                    state=scheme_data["state"],
                    category=scheme_data["category"],
                    target_group=scheme_data.get("target_group", ""),
                    eligibility_criteria=scheme_data.get("eligibility_criteria", {}),
                    benefits=scheme_data.get("benefits", {}),
                    application_process=scheme_data.get("application_process", {}),
                    official_link=scheme_data.get("official_link", ""),
                    tags=scheme_data.get("tags", [])
                )
                session.add(new_scheme)
                await session.commit()
                logger.info(f"Inserted scheme: {scheme_data['id']}")
            except Exception as e:
                logger.error(f"Error inserting scheme: {e}")
                await session.rollback()

    async def get_all_schemes(self):
        """Retrieve all schemes."""
        async with self.SessionLocal() as session:
            stmt = select(SchemeModel)
            result = await session.execute(stmt)
            schemes = result.scalars().all()
            return [s.to_dict() for s in schemes]

    async def filter_schemes(self, state: str = None, category: str = None):
        """Filter schemes by state and category."""
        async with self.SessionLocal() as session:
            stmt = select(SchemeModel)
            if state:
                stmt = stmt.where((SchemeModel.state == state) | (SchemeModel.state == "Central"))
            if category:
                stmt = stmt.where(SchemeModel.category == category)
            
            result = await session.execute(stmt)
            schemes = result.scalars().all()
            return [s.to_dict() for s in schemes]

# Singleton instance
sql_db_service = SQLDatabaseService()
