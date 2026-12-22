# Overview

CCX deploys Valkey in the **Sentinel** configuration. One node is the primary and accepts reads and writes. The other nodes are replicas: they receive changes from the primary through Valkey replication and accept only reads. Valkey Sentinel monitors the nodes and promotes a replica if the primary fails.

For the Valkey versions that CCX supports, see [Supported databases](../../Supported-Databases.md).

## Nodes

When you deploy the datastore, choose one of these node counts:

| Nodes | Use |
|---|---|
| 1 primary | Development and testing. There is no failover. |
| 1 primary, 2 replicas | Production. A replica can take over if the primary fails. |

## Persistence

Valkey keeps its data in memory. CCX also writes the data to disk with both RDB snapshots and the append-only file (AOF), so the data survives a restart. See [Configuration](configuration.md).

## Storage

The volume size is fixed at twice the amount of RAM of the instance. You cannot choose the storage size in the deploy wizard, change the volume type or extend the storage.

## Extensions

The deploy wizard lists these extensions as supported for Valkey:

- Valkey/JSON
- Valkey/Search

## Connect to the datastore

The **Nodes** tab of the datastore shows the connection information. Clients can only connect from a trusted source. See [Firewall](../../../Howto/Firewall.md).

To create users with their own privileges, see [User management](User-Management.md).

## Further reading

- [Configuration](configuration.md)
- [User management](User-Management.md)
- [Backup](backup.md)
