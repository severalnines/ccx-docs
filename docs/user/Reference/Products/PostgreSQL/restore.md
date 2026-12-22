# Restore

You can restore a PostgreSQL backup in two ways:

- On the existing datastore. This replaces the current data, and you can restore to a point in time.
- On a new datastore. CCX creates a new datastore from the backup.

For the steps in the CCX UI, see [Backup and restore](../../../Howto/Restore-backup.md) and [Create a datastore from a backup](../../../Howto/Create-Datastore-From-Backup.md). This page describes what is specific to PostgreSQL.

A restore can take a long time. The duration depends on the size of the backup and, for point-in-time recovery, on the amount of WAL to replay.

## Restore a backup on the existing datastore

CCX configures `archive_mode=always` and an `archive_command` on every node, so the write-ahead log (WAL) is archived continuously. During a restore, CCX also sets the `restore_command`, which PostgreSQL uses to read the archived WAL.

To restore to a point in time, CCX restores the full backup taken before that time, then replays the WAL until it reaches the time you choose. Changes made after that time are not restored.

:::warning

Each restore with point-in-time recovery starts a new PostgreSQL timeline. If you run several restores, the timeline history changes, and a later point-in-time restore may not return the data you expect. Check the restored data before you write to the datastore again.

:::

:::danger

A restore replaces the current data on the datastore. Data written after the restore point is lost.

:::

## Restore a backup on a new datastore

CCX creates a new datastore from the full backup. Point-in-time recovery is not available for this option. The new datastore contains the data as it was when the backup was taken.

## Related

- [Backup](backup.md)
- [PostgreSQL documentation: Timelines](https://www.postgresql.org/docs/current/continuous-archiving.html#BACKUP-TIMELINES)
