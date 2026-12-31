using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Data;

public static class UserSchema
{
    public static async Task EnsureAsync(AuthDbContext db, CancellationToken cancellationToken = default)
    {
        await AddColumnIfMissing(
            db,
            """
            SELECT COUNT(*) AS "Value"
            FROM pragma_table_info('Users')
            WHERE name = 'Name'
            """,
            """ALTER TABLE "Users" ADD COLUMN "Name" TEXT NOT NULL DEFAULT '';""",
            cancellationToken);
        await AddColumnIfMissing(
            db,
            """
            SELECT COUNT(*) AS "Value"
            FROM pragma_table_info('Users')
            WHERE name = 'Role'
            """,
            """ALTER TABLE "Users" ADD COLUMN "Role" TEXT NOT NULL DEFAULT 'User';""",
            cancellationToken);
        await AddColumnIfMissing(
            db,
            """
            SELECT COUNT(*) AS "Value"
            FROM pragma_table_info('Users')
            WHERE name = 'IsMainAdmin'
            """,
            """ALTER TABLE "Users" ADD COLUMN "IsMainAdmin" INTEGER NOT NULL DEFAULT 0;""",
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS "UserFloors" (
                "UserId" TEXT NOT NULL,
                "FloorSlug" TEXT NOT NULL,
                CONSTRAINT "PK_UserFloors" PRIMARY KEY ("UserId", "FloorSlug"),
                CONSTRAINT "FK_UserFloors_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id") ON DELETE CASCADE
            );
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            UPDATE "Users"
            SET "Name" = TRIM(COALESCE("FirstName", '') || ' ' || COALESCE("LastName", ''))
            WHERE "Name" IS NULL OR "Name" = '';
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            UPDATE "Users"
            SET "Role" = 'Admin', "IsMainAdmin" = 1
            WHERE "Email" = 'admin@githubco.local';
            """,
            cancellationToken);

        await db.Database.ExecuteSqlRawAsync(
            """
            UPDATE "Users"
            SET "Role" = 'User', "IsMainAdmin" = 0
            WHERE "Email" = 'staff@githubco.local';
            """,
            cancellationToken);

        await GrantFloorIfMissing(db, "admin@githubco.local", "floor1", cancellationToken);
        await GrantFloorIfMissing(db, "admin@githubco.local", "floor2", cancellationToken);
        await GrantFloorIfMissing(db, "staff@githubco.local", "floor1", cancellationToken);
    }

    private static async Task AddColumnIfMissing(
        AuthDbContext db,
        string existsSql,
        string alterSql,
        CancellationToken cancellationToken)
    {
        var exists = await db.Database
            .SqlQueryRaw<int>(existsSql)
            .SingleAsync(cancellationToken);

        if (exists == 0)
        {
            await db.Database.ExecuteSqlRawAsync(alterSql, cancellationToken);
        }
    }

    private static async Task GrantFloorIfMissing(
        AuthDbContext db,
        string email,
        string floorSlug,
        CancellationToken cancellationToken)
    {
        await db.Database.ExecuteSqlRawAsync(
            """
            INSERT OR IGNORE INTO "UserFloors" ("UserId", "FloorSlug")
            SELECT "Id", {0}
            FROM "Users"
            WHERE "Email" = {1};
            """,
            [floorSlug, email],
            cancellationToken);
    }
}
