# Backup and restore

CCX backs up Microsoft SQL Server with SQL Server's own native backup. From CCX 1.58, on SQL Server 2022 and later, backups are streamed directly to S3. For older backups, see [Backups taken before CCX 1.58](#backups-taken-before-ccx-158).

## Backup

### How backups are taken

Backups use SQL Server's `BACKUP ... TO URL`, which writes the backup straight to S3 storage:

- Nothing is written to the database server's disk first, and there is no separate upload step. A backup is complete when SQL Server has finished writing it to S3.
- Every backup is compressed, encrypted (AES-256) and checksummed by SQL Server.
- Each database is written to its own object, so a backup of a datastore with several databases contains one file per database.
- In the Always On configuration, backups are taken on the primary. After a failover, backups continue on the new primary.

### Backup types and schedule

Three backup types are used together:

| Type | What it contains | Default schedule |
|---|---|---|
| Full | The complete database | Once a day |
| Differential (shown as "incremental" in the backup schedule) | Changes since the last full backup | Every hour |
| Log | The transaction log since the previous log backup | Every 15 minutes |

The log backups determine how much data can be lost: with the default schedule, there is normally a restore point about every 15 minutes.

You can change the backup schedule and pause it. See [Backup and restore](../../../Howto/Restore-backup.md).

### After a failover or a restore

The first backup taken on a new primary after a failover is always a full backup, even if a differential or log backup was scheduled.

The first backup taken after a restore is also a full backup, even if a differential or log backup was scheduled. The restored databases no longer continue the chain of backups taken before the restore, so a new chain is started from a full backup.

Normal scheduling continues after that.

### Deleting backups

When a backup is deleted, either manually or because it has passed the retention period, its files are removed from S3 storage.

## Restore

### Restore a backup on the existing datastore

Restoring starts from a full backup. The **Restore from Backup** dialog lists the full backup and every restore point taken after it: the differential backups (shown as *Incremental*) and the log backups.

#### Prerequisites

- A SQL Server datastore in the **Available** state.
- A completed full backup on the **Backups** tab.
- A time when the databases can be offline. They are unavailable to applications while the restore runs.

#### Steps

1. Open the datastore and go to the **Backups** tab.
2. On the **All Backups** subtab, find the full backup to restore from, and select **Restore** from its **Actions** menu.
3. In the **Restore from Backup** dialog, choose what to restore:

   - **Restore Full Backup** restores the full backup only.
   - **Restore Latest** restores the newest restore point in the list.
   - **Select** on a row restores up to that restore point.
4. Confirm the restore.

![Restore from Backup dialog with the full backup and its restore points](../../../images/mssql-restore-from-backup.png)

CCX builds the sequence SQL Server needs to reach the chosen point and restores it on the primary:

- **Full backup:** the full backup only.
- **Differential backup:** the full backup, then the chosen differential backup.
- **Log backup:** the full backup, then the most recent differential backup taken after the full backup and before the chosen log backup (if there is one), then every log backup after that up to and including the chosen one.

Choosing a log backup restores the database to the moment that log backup was taken.

The backup files are read directly from S3 storage. In the Always On configuration, `ccxdb` is also restored on the secondary and rejoined to the availability group, so it is highly available again when the restore finishes. Other user-created databases are not replicated. See [Limitations](limitations.md).

The restore appears in **Events & Logs**. When it finishes, the datastore returns to the **Available** state.

:::danger

A restore replaces the current contents of the restored databases. Data written after the chosen restore point is lost.

:::

:::note

Backups taken before a failover can be restored after it, on the new primary.

:::

### Backups taken before CCX 1.58

Backups taken before CCX 1.58 (written to disk first and then uploaded) can still be restored. CCX downloads them to the primary before restoring them. A restore sequence may mix both kinds, for example an older full backup followed by newer differential and log backups.
