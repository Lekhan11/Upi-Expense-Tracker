from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

from app.config import settings
from app.models.transaction import TransactionDocument


client: AsyncIOMotorClient = None


async def connect_db():
    global client
    client = AsyncIOMotorClient(settings.mongodb_url)
    await init_beanie(
        database=client[settings.mongodb_name],
        document_models=[TransactionDocument],
    )


async def close_db():
    global client
    if client:
        client.close()