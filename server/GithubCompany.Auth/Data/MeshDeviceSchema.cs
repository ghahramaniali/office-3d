using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Data;

public static class MeshDeviceSchema
{
    public static async Task EnsureAsync(AuthDbContext db, CancellationToken cancellationToken = default)
    {
        await db.Database.ExecuteSqlRawAsync(
            """
            DROP INDEX IF EXISTS "IX_MeshDevices_DeviceId_Unique";
            """,
            cancellationToken);

        var hasFloorSlug = await db.Database
            .SqlQueryRaw<int>(
                """
                SELECT COUNT(*) AS "Value"
                FROM pragma_table_info('MeshDevices')
                WHERE name = 'FloorSlug'
                """)
            .SingleAsync(cancellationToken);

        if (hasFloorSlug == 0)
        {
            await db.Database.ExecuteSqlRawAsync(
                """
                ALTER TABLE "MeshDevices" ADD COLUMN "FloorSlug" TEXT NOT NULL DEFAULT '';
                """,
                cancellationToken);
        }

        await db.Database.ExecuteSqlRawAsync(
            """
            UPDATE "MeshDevices"
            SET "FloorSlug" = 'floor2'
            WHERE ("FloorSlug" IS NULL OR "FloorSlug" = '')
              AND "MeshId" IN ('light', 'light2', 'light3', 'Conditioner', 'fridge');
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            UPDATE "MeshDevices"
            SET "FloorSlug" = 'floor1'
            WHERE "FloorSlug" IS NULL OR "FloorSlug" = '';
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            DROP INDEX IF EXISTS "IX_MeshDevices_MeshId";
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_MeshDevices_FloorSlug_MeshId"
            ON "MeshDevices" ("FloorSlug", "MeshId");
            """,
            cancellationToken);
    }
}
