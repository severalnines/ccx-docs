# Overview

CCX deploys PostgreSQL in the **Streaming Replication** configuration. One node is the primary and accepts reads and writes. The other nodes are replicas: they receive changes from the primary through PostgreSQL's asynchronous streaming replication and accept only reads.

For the PostgreSQL versions that CCX supports, see [Supported databases](../../Supported-Databases.md).

## Nodes

When you deploy the datastore, choose one of these node counts:

| Nodes | Use |
|---|---|
| 1 primary | Development and testing. There is no failover. |
| 1 primary, 1 replica | Production. A replica can take over if the primary fails. |
| 1 primary, 2 replicas | Production with more read capacity and one extra replica for failover. |

You can add or remove replicas later. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

If the primary fails, CCX promotes a replica to be the new primary. You can also promote a replica yourself, for example to move the primary to a larger instance. See [Promote a replica](../../../Howto/Promote-a-replica.md).

## Connect to the datastore

The **Nodes** tab of the datastore shows two endpoints under **Connection information**:

- The primary endpoint. Use it for writes, and for reads that must see the latest data.
- The replica endpoint. Use it to spread read-only queries over the replicas. Replication is asynchronous, so a replica can lag behind the primary.

The datastore accepts TLS connections. To verify the server certificate, download the CA certificate from the **Settings** tab, under **Authentication**.

Clients can only connect from a trusted source. See [Firewall](../../../Howto/Firewall.md).

CCX creates the admin user `ccxadmin` and the database `ccxdb` when it deploys the datastore. `ccxadmin` is not a PostgreSQL superuser. See [Limitations](limitations.md).

## Storage

- You can extend the storage, but you cannot reduce it. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).
- The maximum size depends on the cloud provider.

## Further reading

- [Configuration](configuration.md)
- [Extensions](extensions.md)
- [Limitations](limitations.md)
- [Backup](backup.md)
- [Restore](restore.md)
- [Importing data](Importing-Data.md)
