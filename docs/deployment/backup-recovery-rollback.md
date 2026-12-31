# Backup, Recovery and Rollback

This document describes the backup, database recovery, and deployment rollback procedures for IPMP.

## 1. Backup Strategy

IPMP uses PostgreSQL custom-format backups created with `pg_dump`.

The local PostgreSQL installation is version 18.

Backup files use the naming convention:

`ipmp_backup_YYYY-MM-DD_HHmmss.dump`

Keep backup copies in two locations:

- Local storage.
- Google Drive.

Never store database passwords or `.env` files alongside backups.

## 2. Creating a PostgreSQL Backup

Open Windows PowerShell in the project directory.

Define the PostgreSQL executable path:

    $pgDump = "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe"

Create a timestamped backup:

    $timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
    $backupFile = "ipmp_backup_$timestamp.dump"

    & $pgDump -h localhost -p 5432 -U indie_pm_app `
        -d indie_pm_db `
        -F c `
        -f $backupFile

    if ($LASTEXITCODE -eq 0) {
        Write-Host "Backup created: $backupFile"
    } else {
        Write-Host "Backup failed!"
    }

The `-F c` option creates a PostgreSQL custom-format archive.

A backup should be created:

- Before every database migration.
- Before meaningful user-testing sessions when useful data has accumulated.
- Monthly while the application is hosted long-term.

## 3. Verifying a Backup Archive

Define the restore executable:

    $pgRestore = "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe"

List the archive contents:

    & $pgRestore --list ".\$backupFile"

Check the exit code:

    if ($LASTEXITCODE -eq 0) {
        Write-Host "Backup archive is readable."
    } else {
        Write-Host "Backup verification failed!"
    }

This verifies that PostgreSQL can read the archive and list its contents.

It does not prove that a complete database restoration will succeed.

## 4. Restoring a Backup

Never test recovery by restoring over the original application database.

Restore into a separate, empty database.

### 4.1 Create a recovery database

The application role `indie_pm_app` does not have permission to create databases.

Use the PostgreSQL administrator account:

    $createdb = "C:\Program Files\PostgreSQL\18\bin\createdb.exe"

    $restoreDb = "indie_pm_restore_test"

    & $createdb -h localhost -p 5432 -U postgres `
        -O indie_pm_app $restoreDb

The database owner is set to `indie_pm_app` so that the application role can perform the restoration.

### 4.2 Restore the archive
# Replace with the actual backup filename.
$backupFile = "ipmp_backup_2026-12-31_195413.dump"

$pgRestore = "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe"

Use the application role:

    & $pgRestore -h localhost -p 5432 -U indie_pm_app `
        -d $restoreDb `
        --no-owner `
        --no-privileges `
        --exit-on-error `
        --single-transaction `
        ".\$backupFile"

    if ($LASTEXITCODE -eq 0) {
        Write-Host "Database restoration successful."
    } else {
        Write-Host "Database restoration failed."
    }

The options:

- `--no-owner`: Do not restore original object ownership.
- `--no-privileges`: Do not restore original grants.
- `--exit-on-error`: Stop when a restoration error occurs.
- `--single-transaction`: Restore atomically.

## 5. Verifying a Restored Database

Compare the original and restored databases.

Run the following query against each database:

    SELECT 'users' AS table_name, COUNT(*) AS records FROM users
    UNION ALL
    SELECT 'projects', COUNT(*) FROM projects
    UNION ALL
    SELECT 'tasks', COUNT(*) FROM tasks;

    SELECT version_num FROM alembic_version;

    SELECT COUNT(*) AS constraint_count
    FROM information_schema.table_constraints
    WHERE table_schema = 'public';

Compare:

- User record count.
- Project record count.
- Task record count.
- Alembic migration revision.
- Constraint count.

Matching counts and revision provide useful verification, but do not prove every individual record is identical.

A successful full restoration and appropriate data checks provide stronger recovery evidence than archive listing alone.

## 6. Recovery Test Cleanup

After completing recovery verification, remove the temporary database.

Use the PostgreSQL administrator account:

    $dropdb = "C:\Program Files\PostgreSQL\18\bin\dropdb.exe"

    & $dropdb -h localhost -p 5432 -U postgres $restoreDb

Never run this command against the original application database.

## 7. Application Deployment Rollback

Application rollback and database recovery are separate operations.

If a new application deployment fails:

1. Stop further deployment changes.
2. Inspect application logs and identify the failure.
3. Roll back the application to the previously working Git commit or deployment.
4. Verify the health endpoint.
5. Test authentication and the main project/task workflows.

Do not automatically downgrade the database when rolling back application code.

## 8. Database Recovery and Migration Failures

Database migrations can modify or remove data.

Before every production migration, create and verify a backup.

If a migration fails:

1. Stop further migration attempts.
2. Inspect the migration error.
3. Determine whether the migration completed, partially completed, or rolled back.
4. Preserve the current database state for investigation.
5. Do not run destructive Alembic downgrades as a routine recovery method.
6. Restore a verified backup into an isolated database first.
7. Decide on a recovery plan before changing the production database.

Restoring an older backup can discard records created after that backup. This must be considered before any production recovery.

## 9. Backup Retention

For the low-traffic portfolio deployment:

- Keep local and Google Drive copies.
- Create a backup before every migration.
- Back up before meaningful testing sessions when useful data has accumulated.
- Create monthly backups while the application remains hosted.
- Verify restoration approximately every three months or after significant backup-process changes.

Hosted Neon recovery must be tested separately after provisioning.

## 10. Current Verification Status

The December 31, 2026 local PostgreSQL backup was restored successfully into an isolated database.

The following matched between the original and restored databases:

| Check | Original | Restored |
|---|---:|---:|
| Users | 3 | 3 |
| Projects | 3 | 3 |
| Tasks | 5 | 5 |
| Alembic revision | d7122b8eab7c | d7122b8eab7c |
| Constraints | 29 | 29 |

This verifies the local backup and restoration procedure.

Hosted Neon backup and recovery remain unverified until provisioning and a separate hosted recovery exercise are authorized.
