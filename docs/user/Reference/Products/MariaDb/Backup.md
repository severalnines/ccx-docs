# Backup

CCX backs up MariaDB datastores with `mariadb-backup` (formerly called Mariabackup). The **Backups** tab shows it as `mariabackup`. To view backups and change the schedule in the CCX UI, see [Backup and restore](../../../Howto/Restore-backup.md).

## Backup method and schedule

CCX takes full and incremental backups with `mariadb-backup`, and backs up the binary logs for point-in-time recovery. The **Backups** tab, under **Backup Schedules**, lists the schedules of your datastore and when they run. See [Restore](restore.md) for how CCX uses these backups.

You can pause a schedule or change when it runs. Pausing or changing a schedule affects only future backups.

## Backup host

CCX takes backups from the primary. In a Multi-Primary datastore (shown as **Multi-Master** in the console), CCX uses the node with the highest `wsrep_local_index`.

## Backup storage

CCX streams backups directly to S3-compatible object storage. Backups are not stored on the database nodes.

## Backup locks

`mariadb-backup` blocks DDL statements while a backup runs. A `CREATE`, `ALTER`, `DROP` or `TRUNCATE` statement on a table waits until the backup is finished. `SHOW FULL PROCESSLIST` shows such a statement with the state `Waiting for backup lock`.

If a DDL statement waits for the backup lock, wait for the backup to finish, then run the statement again.
