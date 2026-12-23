# Backup

CCX backs up MySQL datastores with Percona XtraBackup. To view backups and change the schedule in the CCX UI, see [Backup and restore](../../../Howto/Restore-backup.md).

## Backup method and schedule

By default, a MySQL datastore has these backup schedules. You see them on the **Backups** tab, under **Backup Schedules**.

| Method | Type | Default recurrence |
|---|---|---|
| `xtrabackup` | Full | Daily |
| `xtrabackup` | Incremental | Hourly |
| `binlog` | Binary log | Every minute |

The binary log backups make point-in-time recovery possible. See [Restore](restore.md).

You can pause a schedule or change when it runs. Pausing or changing a schedule affects only future backups.

## Backup host

CCX takes backups from the primary. In a Multi-Primary datastore (shown as **Multi-Master** in the console), CCX uses the node with the highest `wsrep_local_index`.

## Backup storage

CCX streams backups directly to S3-compatible object storage. Backups are not stored on the database nodes.

## Backup locks

Percona XtraBackup uses the `--lock-ddl` option, which blocks DDL statements while a backup runs. A `CREATE`, `ALTER`, `DROP` or `TRUNCATE` statement on a table waits until the backup is finished. `SHOW FULL PROCESSLIST` shows such a statement with the state `Waiting for backup lock`.

If a DDL statement waits for the backup lock, wait for the backup to finish, then run the statement again.
