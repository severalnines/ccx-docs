# Back up and restore a datastore

CCX backs up every datastore on a schedule. This page explains the backup schedules and how to restore a backup on the same datastore. To restore a backup into a new datastore instead, see [Create a datastore from a backup](Create-Datastore-From-Backup.md).

## Prerequisites

- A datastore in the **Available** state, with at least one completed backup.
- To restore: no application writes that you still need. A restore overwrites the current data.

## How CCX backs up a datastore

The **Backups** tab has two subtabs:

- **All Backups**: the backups taken, with their method, type, status, start time, duration and size.
- **Backup Schedules**: the schedules, with their **Method**, **Type**, **Status**, **Host**, **Recurrence** and **Action**.

The default schedules depend on the database:

| Database | Default backups |
|---|---|
| PostgreSQL | A full backup with `pg_basebackup` once a day. |
| MySQL | A full backup with `xtrabackup` once a day, an incremental backup with `xtrabackup` every hour, and the binary logs every minute. |
| MariaDB | A full backup with `mariabackup` once a day, an incremental backup every hour, and the binary logs every minute. |
| Valkey | RDB and AOF files. See [Valkey backup](../Reference/Products/Valkey/backup.md). |
| Microsoft SQL Server | Full, differential and log backups. See [SQL Server backup and restore](../Reference/Products/MSSQLServer/backup-restore.md). |

The **Recurrence** column shows the schedule as a cron expression in UTC. For example, `TZ=UTC 15 1 * * *` runs every day at 01:15 UTC.

![Backup Schedules subtab with the Pause and Edit actions](../images/backup_schedule.png)

### Change the retention period

1. Open the datastore and go to the **Backups** tab.
2. Click **Backup settings**.
3. Enter the **Retention period**, in days.

CCX deletes backups that are older than the retention period.

### Edit or pause a backup schedule

1. Go to the **Backups** tab, then **Backup Schedules**.
2. In the row of the schedule, click **⋯**, then **Edit** or **Pause**.
3. If you edit the schedule, select **Hourly** or **Daily**, and set the interval and the start time in UTC.
4. Click **Save**.

![Edit full backup schedule dialog](../images/backup_schedule_edit.png)

Changes to a schedule apply only to future backups. Backups that already exist do not change.

## Restore a backup

:::danger

A restore overwrites the current data of the datastore. All changes made after the backup, or after the point in time you restore to, are lost.

:::

1. Go to the **Backups** tab, then **All Backups**.
2. In the row of the backup, click **⋯**, then **Restore**.

    ![All Backups subtab with the actions menu](../images/restore_backup.png)

3. Check the **Backup ID**, **Type** and **Size** under **Backup info**.
4. Optional: turn on **Use point in time recovery** and select the time to restore to. See [Point-in-time recovery](#point-in-time-recovery).
5. Read the warning. It shows the creation time of the backup, for example `2024-10-03 05:00 UTC`.
6. Click **Restore**.

![Restore a backup dialog](../images/restore_backup_dialog.png)

The datastore is unavailable to applications while the restore runs. Follow the progress on the **Events & Logs** tab. When the datastore is **Available** again, the restore is complete.

### Point-in-time recovery

Point-in-time recovery restores a full backup and then replays the changes up to the time you select:

- **PostgreSQL**: replays the WAL. See [PostgreSQL restore](../Reference/Products/PostgreSQL/restore.md).
- **MySQL** and **MariaDB**: replays the binary logs. See [MySQL restore](../Reference/Products/MySQL/restore.md) and [MariaDB restore](../Reference/Products/MariaDb/restore.md).
- **Microsoft SQL Server**: the restore dialog lists restore points instead of a time selector. With the default schedule, there is a log backup about every 15 minutes. See [SQL Server backup and restore](../Reference/Products/MSSQLServer/backup-restore.md).

Valkey does not support point-in-time recovery.

## Related

- [Create a datastore from a backup](Create-Datastore-From-Backup.md)
- [Export data or copy it to another datastore](Export-Data.md)
