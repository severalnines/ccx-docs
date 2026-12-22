# Backup

CCX backs up PostgreSQL datastores with `pg_basebackup`, PostgreSQL's own tool for full physical backups.

## How backups are taken

- Each backup is a full copy of the data directory of one node. It contains all databases on the datastore.
- If the datastore has replicas, CCX takes the backup from a replica, so the backup does not load the primary. On a datastore with one node, CCX takes the backup from the primary.
- Backups are streamed directly to S3 storage. They are not written to the database server's disk first.

## WAL archiving

All nodes run with `archive_mode=always`, so every node archives its write-ahead log (WAL). CCX uses the archived WAL for point-in-time recovery: it restores a full backup and then replays the WAL up to the time you choose. See [Restore](restore.md).

## Schedule

By default, CCX takes a full backup once a day. The **Backup Schedules** subtab of the **Backups** tab shows the schedule, for example:

| Method | Type | Recurrence |
|---|---|---|
| `pg_basebackup` | full | `TZ=UTC 15 1 * * *` (every day at 01:15 UTC) |

The time of day can differ between datastores.

You can change the schedule, pause it, and set how long backups are kept. See [Backup and restore](../../../Howto/Restore-backup.md).

## Related

- [Restore](restore.md)
- [Create a datastore from a backup](../../../Howto/Create-Datastore-From-Backup.md)
- [Export data](../../../Howto/Export-Data.md)
