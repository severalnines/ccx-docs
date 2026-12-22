# Backup

CCX backs up Valkey datastores by copying the persistence files of the datastore.

## How backups are taken

A Valkey backup contains both the RDB snapshot and the append-only file (AOF). See [Configuration](configuration.md) for how CCX configures persistence.

Valkey backups are full backups. Point-in-time recovery is not available for Valkey: a restore returns the data as it was when the backup was taken.

## Schedule

The **Backup Schedules** subtab of the **Backups** tab shows the backup schedule. You can change the schedule, pause it, and set how long backups are kept. See [Backup and restore](../../../Howto/Restore-backup.md).

## Related

- [Overview](overview.md)
- [Backup and restore](../../../Howto/Restore-backup.md)
