# Overview

CCX supports two Microsoft SQL Server configurations:

| Configuration | Nodes | Use |
|---|---|---|
| **Always On** (shown as **Always On (async commit mode)** in the console) | 1 primary, 1 secondary | Production. The secondary is kept up to date with an availability group in asynchronous commit mode, and can take over from the primary. |
| **Single server** | 1 | Development and testing. There is no high availability. |

CCX deploys SQL Server with a Standard edition license by default. Your CCX provider can configure another edition. For the SQL Server versions that CCX supports, see [Supported databases](../../Supported-Databases.md).

## Scaling

- You cannot add or remove nodes. A Standard edition license does not allow more than two nodes in an availability group, and you cannot add nodes to a Single server datastore.
- You can extend the storage, but you cannot reduce it. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

## Storage

- The maximum size depends on the cloud provider.
- You cannot change the volume type of a Single server datastore.

## Further reading

- [Configuration](configurations.md)
- [User management](User-Management.md)
- [Limitations](limitations.md)
- [Backup and restore](backup-restore.md)
